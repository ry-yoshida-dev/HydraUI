import pytest
from serve_example import CONFIG_DIR, register_configs

from hydra_ui_server import Composition, ConfigComposer, ConfigGroup, ConfigSelection, ConfigSource


@pytest.fixture(scope="module")
def composer() -> ConfigComposer:
    register_configs()
    return ConfigComposer(CONFIG_DIR, "config")


def groups_by_path(composition: Composition) -> dict[str, ConfigGroup]:
    return {group.path: group for group in composition.groups}


def test_defaults_resolve_through_every_level(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection())
    config = composition.config
    assert config.detector.backbone.stem.out_channels == 32
    assert config.detector.neck.in_channels == [128, 256, 512]
    assert config.detector.head.num_classes == 5
    assert config.tracker.buffer_frames == 60
    assert config.runtime.device.name == "MPS"
    groups: dict[str, ConfigGroup] = groups_by_path(composition)
    assert groups["detector/backbone/stem"].selected == "focus"
    assert groups["experiment"].selected is None


def test_groups_placed_under_another_package_keep_their_package(composer: ConfigComposer) -> None:
    default: Composition = composer.compose(ConfigSelection())
    groups: dict[str, ConfigGroup] = groups_by_path(default)
    assert groups["sink@output"] == ConfigGroup("sink@output", ("json", "overlay", "video"), "overlay", "overlay")
    assert "sink" not in groups

    chosen: Composition = composer.compose(ConfigSelection(groups={"sink@output": "video"}))
    assert chosen.overrides == ("sink@output=video",)
    assert chosen.config.output.codec == "h264"
    assert "sink" not in chosen.config

    removed: Composition = composer.compose(ConfigSelection(groups={"sink@output": None}))
    assert removed.overrides == ("~sink@output",)
    assert "output" not in removed.config


def test_experiments_override_choices_of_other_groups(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(groups={"experiment": "night_traffic"}))
    assert composition.overrides == ("+experiment=night_traffic",)
    groups: dict[str, ConfigGroup] = groups_by_path(composition)
    assert groups["detector/backbone"].selected == "swin"
    assert groups["detector/backbone"].default_selected == "cspdarknet"
    assert groups["tracker/reid"].selected == "osnet"
    assert composition.config.detector.backbone.stem.out_channels == 96
    assert composition.config.runtime.precision.name == "FP32"


def test_options_extending_a_sibling_inherit_its_values(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(groups={"detector/backbone": "resnet101"}))
    assert composition.config.detector.backbone.depth == 101
    assert composition.config.detector.backbone.norm.kind == "batch"
    assert "detector/backbone/stem" not in groups_by_path(composition)


def source_paths(source: ConfigSource) -> list[str]:
    return [source.config_path, *(path for child in source.children for path in source_paths(child))]


def test_loaded_configs_follow_every_level_and_package(composer: ConfigComposer) -> None:
    sources: ConfigSource = composer.compose(ConfigSelection()).sources
    children: dict[str, ConfigSource] = {child.config_path: child for child in sources.children}
    assert children["runtime_schema"].file is None
    assert children["sink/overlay"].group == "sink"
    assert children["sink/overlay"].package == "output"
    stem: ConfigSource = children["detector/yolo"].children[0].children[0]
    assert (stem.config_path, stem.package) == ("detector/backbone/stem/focus", "detector.backbone.stem")


def test_experiments_swap_the_configs_and_files_in_use(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(groups={"experiment": "night_traffic"}))
    paths: list[str] = source_paths(composition.sources)
    assert "experiment/night_traffic" in paths
    assert "detector/detr" in paths
    assert "detector/yolo" not in paths
    in_use: set[str] = {file.path for file in composition.files if file.is_in_use}
    assert "detector/backbone/swin.yaml" in in_use
    assert "detector/yolo.yaml" not in in_use
    assert "tracker/reid/osnet.yaml" in in_use
    assert "tracker/bytetrack.yaml" not in in_use

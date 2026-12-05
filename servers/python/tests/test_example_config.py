import shutil
from pathlib import Path

import pytest
from serve_example import CONFIG_DIR, register_configs

from hydra_ui_server.composition import CompositionResult, ConfigComposer, ConfigDependency, ConfigGroup, ConfigSource
from hydra_ui_server.directory import DirectoryFiles


@pytest.fixture(scope="module")
def composer() -> ConfigComposer:
    register_configs()
    return ConfigComposer(DirectoryFiles(CONFIG_DIR), "config")


def composed_with(tmp_path: Path, old: str, new: str) -> CompositionResult:
    register_configs()
    root: Path = tmp_path / "conf"
    shutil.copytree(CONFIG_DIR, root)
    config: Path = root / "config.yaml"
    text: str = config.read_text(encoding="utf-8")
    assert old in text
    config.write_text(text.replace(old, new), encoding="utf-8")
    return ConfigComposer(DirectoryFiles(root), "config").compose()


def with_experiment(tmp_path: Path) -> CompositionResult:
    # As `+experiment=night_traffic` would, the experiment comes last in the primary defaults list.
    return composed_with(tmp_path, "  - _self_\n", "  - _self_\n  - experiment: night_traffic\n")


def groups_by_path(composition: CompositionResult) -> dict[str, ConfigGroup]:
    return {group.path: group for group in composition.groups}


def test_defaults_resolve_through_every_level(composer: ConfigComposer) -> None:
    composition: CompositionResult = composer.compose()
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
    default: CompositionResult = composer.compose()
    groups: dict[str, ConfigGroup] = groups_by_path(default)
    assert groups["sink@output"] == ConfigGroup("sink@output", ("json", "overlay", "video"), "overlay")
    assert "sink" not in groups
    assert "sink" not in default.config


def test_a_group_under_another_package_composes_the_option_written(tmp_path: Path) -> None:
    chosen: CompositionResult = composed_with(tmp_path, "sink@output: overlay", "sink@output: video")
    assert chosen.config.output.codec == "h264"
    assert "sink" not in chosen.config


def test_experiments_override_choices_of_other_groups(tmp_path: Path) -> None:
    composition: CompositionResult = with_experiment(tmp_path)
    groups: dict[str, ConfigGroup] = groups_by_path(composition)
    assert groups["experiment"].selected == "night_traffic"
    assert groups["detector/backbone"].selected == "swin"
    assert groups["tracker/reid"].selected == "osnet"
    assert composition.config.detector.backbone.stem.out_channels == 96
    assert composition.config.runtime.precision.name == "FP32"


def test_options_extending_a_sibling_inherit_its_values(tmp_path: Path) -> None:
    register_configs()
    root: Path = tmp_path / "conf"
    shutil.copytree(CONFIG_DIR, root)
    detector: Path = root / "detector" / "yolo.yaml"
    text: str = detector.read_text(encoding="utf-8")
    detector.write_text(text.replace("backbone: cspdarknet", "backbone: resnet101"), encoding="utf-8")
    composition: CompositionResult = ConfigComposer(DirectoryFiles(root), "config").compose()
    assert composition.config.detector.backbone.depth == 101
    assert composition.config.detector.backbone.norm.kind == "batch"
    assert "detector/backbone/stem" not in groups_by_path(composition)


def source_paths(source: ConfigSource) -> list[str]:
    return [source.config_path, *(path for child in source.children for path in source_paths(child))]


def test_loaded_configs_follow_every_level_and_package(composer: ConfigComposer) -> None:
    sources: ConfigSource = composer.compose().sources
    children: dict[str, ConfigSource] = {child.config_path: child for child in sources.children}
    assert children["runtime_schema"].file is None
    assert children["sink/overlay"].group == "sink"
    assert children["sink/overlay"].package == "output"
    stem: ConfigSource = children["detector/yolo"].children[0].children[0]
    assert (stem.config_path, stem.package) == ("detector/backbone/stem/focus", "detector.backbone.stem")


def test_experiments_swap_the_configs_and_files_in_use(tmp_path: Path) -> None:
    composition: CompositionResult = with_experiment(tmp_path)
    paths: list[str] = source_paths(composition.sources)
    assert "experiment/night_traffic" in paths
    assert "detector/detr" in paths
    assert "detector/yolo" not in paths
    in_use: set[str] = {file.path for file in composition.files if file.is_in_use}
    assert "detector/backbone/swin.yaml" in in_use
    assert "detector/yolo.yaml" not in in_use
    assert "tracker/reid/osnet.yaml" in in_use
    assert "tracker/bytetrack.yaml" not in in_use


def dependency_pairs(composition: CompositionResult) -> set[tuple[str, str, str, str]]:
    return {
        (dependency.config_path, dependency.target_config_path, dependency.key, dependency.target_key)
        for dependency in composition.dependencies
    }


def test_dependencies_follow_interpolations_across_files(composer: ConfigComposer) -> None:
    pairs: set[tuple[str, str, str, str]] = dependency_pairs(composer.compose())
    # Absolute, relative, resolver-nested and oc.select references, and a group placed under another package.
    assert ("source/file", "detector/yolo", "source.resize.width", "detector.input_size") in pairs
    assert (
        "detector/neck/pafpn",
        "detector/backbone/cspdarknet",
        "detector.neck.in_channels",
        "detector.backbone.out_channels",
    ) in pairs
    assert ("tracker/bytetrack", "source/file", "tracker.buffer_frames", "source.frame_rate") in pairs
    assert ("config", "tracker/bytetrack", "visualization.show_tracks", "tracker.is_enabled") in pairs
    assert ("sink/overlay", "config", "output.labels", "visualization.title") in pairs


def test_dependencies_leave_out_values_read_within_a_file(composer: ConfigComposer) -> None:
    dependencies: tuple[ConfigDependency, ...] = composer.compose().dependencies
    assert all(dependency.config_path != dependency.target_config_path for dependency in dependencies)
    assert "source.resize.height" not in {dependency.key for dependency in dependencies}


def test_dependencies_point_at_the_config_that_wrote_the_value_last(tmp_path: Path) -> None:
    pairs: set[tuple[str, str, str, str]] = dependency_pairs(with_experiment(tmp_path))
    # The experiment overrides the score detr.yaml interpolates within itself, so detr now reads the experiment's.
    assert (
        "detector/detr",
        "experiment/night_traffic",
        "detector.thresholds.per_class.person",
        "detector.thresholds.score",
    ) in pairs
    assert not any(pair[2] == "run.name" for pair in pairs)

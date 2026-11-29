from pathlib import Path

import pytest
from hydra import compose, initialize_config_dir
from omegaconf import OmegaConf

from hydra_ui_server import (
    Composition,
    CompositionError,
    ConfigComposer,
    ConfigDirectory,
    ConfigFile,
    ConfigGroup,
    ConfigSelection,
    ConfigSource,
)

CONFIG_DIR: Path = Path(__file__).parent / "conf"


@pytest.fixture(scope="module")
def composer() -> ConfigComposer:
    return ConfigComposer(ConfigDirectory(CONFIG_DIR), "config")


def groups_by_path(composition: Composition) -> dict[str, ConfigGroup]:
    return {group.path: group for group in composition.groups}


def test_defaults_compose_without_overrides(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection())
    assert composition.overrides == ()
    assert composition.config.model.name == "resnet"
    assert "hydra" not in composition.config
    groups: dict[str, ConfigGroup] = groups_by_path(composition)
    assert groups["model"] == ConfigGroup("model", ("resnet", "vit"), "resnet", "resnet")
    assert groups["augmentation"] == ConfigGroup("augmentation", ("heavy", "light"), None, None)
    assert "model/backbone" not in groups


def files_in_use(composition: Composition) -> set[str]:
    return {file.path for file in composition.files if file.is_in_use}


def test_loaded_configs_nest_under_the_config_that_lists_them(composer: ConfigComposer) -> None:
    sources: ConfigSource = composer.compose(ConfigSelection(groups={"model": "vit"})).sources
    assert (sources.config_path, sources.file, sources.group, sources.package) == ("config", "config.yaml", None, "")
    assert [child.config_path for child in sources.children] == ["model/vit", "optimizer/adam"]
    vit: ConfigSource = sources.children[0]
    assert vit.group == "model"
    assert vit.children == (
        ConfigSource(
            config_path="model/backbone/base",
            file="model/backbone/base.yaml",
            group="model/backbone",
            package="model.backbone",
            children=(),
        ),
    )


def test_files_tell_whether_the_composition_loads_them(composer: ConfigComposer) -> None:
    defaults: Composition = composer.compose(ConfigSelection())
    assert files_in_use(defaults) == {"config.yaml", "model/resnet.yaml", "optimizer/adam.yaml"}
    assert ConfigFile("model/backbone/base.yaml", False) in defaults.files
    assert files_in_use(composer.compose(ConfigSelection(groups={"model": "vit", "augmentation": "light"}))) == {
        "config.yaml",
        "model/vit.yaml",
        "model/backbone/base.yaml",
        "optimizer/adam.yaml",
        "augmentation/light.yaml",
    }


def test_group_choices_become_overrides(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(
        ConfigSelection(groups={"model": "vit", "augmentation": "light", "optimizer": None})
    )
    assert composition.overrides == ("+augmentation=light", "model=vit", "~optimizer")
    assert composition.config.model.backbone.width == 768
    assert "optimizer" not in composition.config
    assert groups_by_path(composition)["model/backbone"].selected == "base"


def test_nested_group_follows_its_parent(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(groups={"model": "vit", "model/backbone": "large"}))
    assert composition.overrides == ("model=vit", "model/backbone=large")
    assert composition.config.model.backbone.heads == 16


def test_nested_group_of_unused_parent_is_dropped(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(groups={"model/backbone": "large"}))
    assert composition.overrides == ()
    assert composition.dropped_groups == ("model/backbone",)
    assert composition.selection.groups == {}


def test_values_missing_from_the_chosen_option_are_dropped(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(
        ConfigSelection(groups={"model": "vit"}, values={"model.depth": 101, "model.dropout": 0.3})
    )
    assert composition.overrides == ("model=vit", "model.dropout=0.3")
    assert composition.dropped_values == ("model.depth",)
    assert composition.selection.values == {"model.dropout": 0.3}


def test_edits_equal_to_the_defaults_are_left_out(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(
        ConfigSelection(groups={"model": "resnet"}, values={"model.depth": 50, "trainer.devices": [0]})
    )
    assert composition.overrides == ()
    assert composition.selection == ConfigSelection()


def test_an_integer_differs_from_an_equal_float(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(values={"model.depth": 50.0}))
    assert composition.overrides == ("model.depth=50.0",)


def test_whole_numbers_set_on_float_keys_stay_floats(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(ConfigSelection(values={"model.dropout": 1}))
    assert composition.overrides == ("model.dropout=1.0",)
    assert composition.selection.values == {"model.dropout": 1.0}
    assert composer.compose(ConfigSelection(values={"optimizer.weight_decay": 0})).overrides == ()


def test_values_and_missing_values_can_be_set(composer: ConfigComposer) -> None:
    composition: Composition = composer.compose(
        ConfigSelection(values={"experiment.name": "run 'a'", "trainer.checkpoint_path": "ckpt/last.pt"})
    )
    assert composition.config.experiment.output_dir == "outputs/run 'a'"
    assert composition.config.trainer.checkpoint_path == "ckpt/last.pt"


def test_unknown_groups_and_options_are_rejected(composer: ConfigComposer) -> None:
    with pytest.raises(CompositionError, match="Unknown config group"):
        composer.compose(ConfigSelection(groups={"dataset": "coco"}))
    with pytest.raises(CompositionError, match="Unknown option"):
        composer.compose(ConfigSelection(groups={"model": "bert"}))


def test_values_hydra_rejects_raise_composition_errors(composer: ConfigComposer) -> None:
    with pytest.raises(CompositionError):
        composer.compose(ConfigSelection(values={"experiment.name": "${unclosed"}))


def test_the_application_keeps_its_own_hydra_state(composer: ConfigComposer) -> None:
    with initialize_config_dir(config_dir=str(CONFIG_DIR.resolve()), version_base="1.3"):
        composer.compose(ConfigSelection(groups={"model": "vit"}))
        application_config = compose(config_name="config")
    assert OmegaConf.select(application_config, "model.name") == "resnet"


def test_dependencies_follow_edits_of_the_files(tmp_path: Path) -> None:
    (tmp_path / "model").mkdir()
    (tmp_path / "config.yaml").write_text("defaults:\n  - model: a\n  - _self_\nwidth: 3\n", encoding="utf-8")
    model: Path = tmp_path / "model" / "a.yaml"
    model.write_text("size: ${width}\n", encoding="utf-8")
    edited: ConfigComposer = ConfigComposer(ConfigDirectory(tmp_path), "config")
    assert [dependency.key for dependency in edited.compose(ConfigSelection()).dependencies] == ["model.size"]

    model.write_text("size: 4\nlimit: ${width}\n", encoding="utf-8")

    assert [dependency.key for dependency in edited.compose(ConfigSelection()).dependencies] == ["model.limit"]


def test_empty_config_names_are_rejected() -> None:
    with pytest.raises(ValueError, match="config_name"):
        ConfigComposer(ConfigDirectory(CONFIG_DIR), "")

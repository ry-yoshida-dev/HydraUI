import shutil
from pathlib import Path

import pytest
from hydra import compose, initialize_config_dir
from hydra.core.config_store import ConfigStore
from omegaconf import OmegaConf
from settings_schema import Palette

from hydra_ui_server.composition import CompositionError, CompositionResult, ConfigComposer, ConfigGroup, ConfigSource
from hydra_ui_server.directory import ConfigFile, DirectoryFiles

CONFIG_DIR: Path = Path(__file__).parent / "conf"


@pytest.fixture(scope="module")
def composer() -> ConfigComposer:
    return ConfigComposer(DirectoryFiles(CONFIG_DIR), "config")


def composer_with_defaults(tmp_path: Path, defaults: str) -> ConfigComposer:
    root: Path = tmp_path / "conf"
    shutil.copytree(CONFIG_DIR, root)
    config: Path = root / "config.yaml"
    text: str = config.read_text(encoding="utf-8")
    config.write_text(text.replace("  - model: resnet\n  - optimizer: adam\n", defaults), encoding="utf-8")
    return ConfigComposer(DirectoryFiles(root), "config")


def groups_by_path(composition: CompositionResult) -> dict[str, ConfigGroup]:
    return {group.path: group for group in composition.groups}


def files_in_use(composition: CompositionResult) -> set[str]:
    return {file.path for file in composition.files if file.is_in_use}


def test_the_config_composes_as_the_files_are_written(composer: ConfigComposer) -> None:
    composition: CompositionResult = composer.compose()
    assert composition.config.model.name == "resnet"
    assert "hydra" not in composition.config
    groups: dict[str, ConfigGroup] = groups_by_path(composition)
    assert groups["model"] == ConfigGroup("model", ("resnet", "vit"), "resnet")
    assert groups["augmentation"] == ConfigGroup("augmentation", ("heavy", "light"), None)
    assert "model/backbone" not in groups


def test_nested_groups_in_use_are_listed(tmp_path: Path) -> None:
    composition: CompositionResult = composer_with_defaults(
        tmp_path, "  - model: vit\n  - augmentation: light\n"
    ).compose()
    assert composition.config.model.backbone.width == 768
    assert "optimizer" not in composition.config
    assert groups_by_path(composition)["model/backbone"] == ConfigGroup("model/backbone", ("base", "large"), "base")
    assert files_in_use(composition) == {
        "config.yaml",
        "model/vit.yaml",
        "model/backbone/base.yaml",
        "augmentation/light.yaml",
    }


def test_loaded_configs_nest_under_the_config_that_lists_them(tmp_path: Path) -> None:
    sources: ConfigSource = composer_with_defaults(tmp_path, "  - model: vit\n  - optimizer: adam\n").compose().sources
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
    composition: CompositionResult = composer.compose()
    assert files_in_use(composition) == {"config.yaml", "model/resnet.yaml", "optimizer/adam.yaml"}
    assert ConfigFile("model/backbone/base.yaml", False) in composition.files


def test_options_of_a_group_are_found_hydra_groups_included(composer: ConfigComposer) -> None:
    assert composer.options_of("model") == ("resnet", "vit")
    assert composer.options_of("model/backbone") == ("base", "large")
    assert "basic" in composer.options_of("hydra/launcher")
    assert composer.options_of("dataset") == ()


def test_groups_on_the_search_path_are_listed_and_offered(tmp_path: Path) -> None:
    root: Path = tmp_path / "conf"
    shared: Path = tmp_path / "shared" / "db"
    root.mkdir()
    shared.mkdir(parents=True)
    (shared / "mysql.yaml").write_text("host: a\n", encoding="utf-8")
    (shared / "sqlite.yaml").write_text("host: b\n", encoding="utf-8")
    (root / "config.yaml").write_text(
        f"defaults:\n  - db: mysql\n  - _self_\nhydra:\n  searchpath:\n    - file://{tmp_path / 'shared'}\n",
        encoding="utf-8",
    )
    composer: ConfigComposer = ConfigComposer(DirectoryFiles(root), "config")
    assert groups_by_path(composer.compose())["db"] == ConfigGroup("db", ("mysql", "sqlite"), "mysql")
    assert composer.options_of("db") == ("mysql", "sqlite")


def test_configs_hydra_rejects_raise_composition_errors(tmp_path: Path) -> None:
    with pytest.raises(CompositionError, match="bert"):
        composer_with_defaults(tmp_path, "  - model: bert\n").compose()


def test_malformed_yaml_raises_a_composition_error_with_the_parse_error(tmp_path: Path) -> None:
    broken: ConfigComposer = composer_with_defaults(tmp_path, "  - model: resnet\n")
    (tmp_path / "conf" / "model" / "resnet.yaml").write_text("name: [resnet\n", encoding="utf-8")
    with pytest.raises(CompositionError, match="flow sequence"):
        broken.compose()


def test_the_application_keeps_its_own_hydra_state(tmp_path: Path) -> None:
    edited: ConfigComposer = composer_with_defaults(tmp_path, "  - model: vit\n")
    with initialize_config_dir(config_dir=str(CONFIG_DIR.resolve()), version_base="1.3"):
        edited.compose()
        application_config = compose(config_name="config")
    assert OmegaConf.select(application_config, "model.name") == "resnet"


def test_dependencies_follow_edits_of_the_files(tmp_path: Path) -> None:
    (tmp_path / "model").mkdir()
    (tmp_path / "config.yaml").write_text("defaults:\n  - model: a\n  - _self_\nwidth: 3\n", encoding="utf-8")
    model: Path = tmp_path / "model" / "a.yaml"
    model.write_text("size: ${width}\n", encoding="utf-8")
    edited: ConfigComposer = ConfigComposer(DirectoryFiles(tmp_path), "config")
    assert [dependency.key for dependency in edited.compose().dependencies] == ["model.size"]

    model.write_text("size: 4\nlimit: ${width}\n", encoding="utf-8")

    assert [dependency.key for dependency in edited.compose().dependencies] == ["model.limit"]


def test_each_key_names_the_last_file_writing_it_at_its_package(tmp_path: Path) -> None:
    ConfigStore.instance().store(name="writers_palette_schema", node=Palette, package="palette")
    files: dict[str, str] = {
        "config.yaml": (
            "defaults:\n  - writers_palette_schema\n  - model: a\n  - _self_\n  - experiment: fast\nseed: 1\n"
        ),
        "model/a.yaml": "depth: 3\nwidth: 8\n",
        "experiment/fast.yaml": "# @package _global_\nmodel:\n  depth: 2\n",
    }
    for path, text in files.items():
        (tmp_path / path).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / path).write_text(text, encoding="utf-8")

    composition: CompositionResult = ConfigComposer(DirectoryFiles(tmp_path), "config").compose()

    assert composition.config.model.depth == 2
    assert composition.writers.writer_of(("model", "depth")) == "experiment/fast"
    assert composition.writers.writer_of(("model", "width")) == "model/a"
    assert composition.writers.writer_of(("seed",)) == "config"
    assert composition.writers.writer_of(("palette", "opacity")) is None


def test_empty_config_names_are_rejected() -> None:
    with pytest.raises(ValueError, match="config_name"):
        ConfigComposer(DirectoryFiles(CONFIG_DIR), "")

from pathlib import Path

from hydra.core.default_element import ResultDefault
from omegaconf import DictConfig, OmegaConf

from hydra_ui_server import ConfigDependency, ConfigDirectory
from hydra_ui_server.composition import DependencyFinder
from hydra_ui_server.directory import FileContentCache


def write(root: Path, files: dict[str, str]) -> ConfigDirectory:
    for path, text in files.items():
        file: Path = root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")
    return ConfigDirectory(root)


def find(directory: ConfigDirectory, loaded: list[ResultDefault], config: DictConfig) -> tuple[ConfigDependency, ...]:
    return DependencyFinder(directory, FileContentCache(directory)).find(loaded, config)


def test_interpolations_reading_another_file_are_found(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path,
        {
            "config.yaml": "defaults:\n  - model: a\n  - _self_\nwidth: 3\n",
            "model/a.yaml": "size: ${width}\nhalf: ${.size}\n",
        },
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="model/a", parent="config", package="model"),
        ResultDefault(config_path="config", package="", primary=True),
    ]
    config: DictConfig = OmegaConf.create({"model": {"size": "${width}", "half": "${.size}"}, "width": 3})

    assert find(directory, loaded, config) == (ConfigDependency("model/a", "config", "model.size", "width"),)


def test_the_last_file_writing_a_key_is_its_writer(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path,
        {"config.yaml": "score: 0.5\nlabel: ${score}\n", "experiment/night.yaml": "score: 0.3\n"},
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="config", package="", primary=True),
        ResultDefault(config_path="experiment/night", parent="config", package=""),
    ]
    config: DictConfig = OmegaConf.create({"score": 0.3, "label": "${score}"})

    assert find(directory, loaded, config) == (ConfigDependency("config", "experiment/night", "label", "score"),)


def test_sections_read_are_written_by_every_file_writing_under_them(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path,
        {
            "config.yaml": "summary: ${oc.select:model,none}\n",
            "model/a.yaml": "depth: 3\n",
            "model/extra.yaml": "width: 4\n",
        },
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="config", package="", primary=True),
        ResultDefault(config_path="model/a", parent="config", package="model"),
        ResultDefault(config_path="model/extra", parent="config", package="model"),
    ]
    config: DictConfig = OmegaConf.create({"summary": "${oc.select:model,none}", "model": {"depth": 3, "width": 4}})

    assert find(directory, loaded, config) == (
        ConfigDependency("config", "model/a", "summary", "model"),
        ConfigDependency("config", "model/extra", "summary", "model"),
    )


def test_configs_that_are_not_files_write_nothing(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(tmp_path, {"config.yaml": "label: ${runtime.device}\n"})
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="config", package="", primary=True),
        ResultDefault(config_path="runtime_schema", parent="config", package="runtime"),
    ]
    config: DictConfig = OmegaConf.create({"label": "${runtime.device}", "runtime": {"device": "cpu"}})

    assert find(directory, loaded, config) == ()


def test_escaped_and_unresolvable_references_are_skipped(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path, {"config.yaml": "literal: \\${width}\nfar: ${....width}\n", "model/a.yaml": "width: 1\n"}
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="config", package="", primary=True),
        ResultDefault(config_path="model/a", parent="config", package=""),
    ]
    config: DictConfig = OmegaConf.create({"literal": "\\${width}", "far": "${....width}", "width": 1})

    assert find(directory, loaded, config) == ()

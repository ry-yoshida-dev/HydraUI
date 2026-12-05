from pathlib import Path

from hydra.core.default_element import ResultDefault
from omegaconf import DictConfig, OmegaConf

from hydra_ui_server import ConfigDependency, ConfigDirectory
from hydra_ui_server.composition import DependencyFinder, KeyWriters
from hydra_ui_server.directory import FileContentCache


def write(root: Path, files: dict[str, str]) -> ConfigDirectory:
    for path, text in files.items():
        file: Path = root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")
    return ConfigDirectory(root)


def find(directory: ConfigDirectory, loaded: list[ResultDefault], config: DictConfig) -> tuple[ConfigDependency, ...]:
    finder: DependencyFinder = DependencyFinder(FileContentCache(directory))
    return finder.find(config, finder.writers(loaded, directory.listing()))


def writers(directory: ConfigDirectory, loaded: list[ResultDefault]) -> KeyWriters:
    return DependencyFinder(FileContentCache(directory)).writers(loaded, directory.listing())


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


def test_a_key_is_written_by_the_last_file_setting_it_at_its_package(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path,
        {
            "config.yaml": "defaults:\n  - detector: yolo\n  - _self_\n  - experiment: fast\nseed: 1\n",
            "detector/yolo.yaml": "input_size: 640\nscore: 0.25\n",
            "experiment/fast.yaml": "# @package _global_\ndetector:\n  input_size: 416\n",
        },
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="detector/yolo", parent="config", package="detector"),
        ResultDefault(config_path="config", package="", primary=True),
        ResultDefault(config_path="experiment/fast", parent="config", package=""),
    ]

    found: KeyWriters = writers(directory, loaded)

    assert found.writer_of(("detector", "input_size")) == "experiment/fast"
    assert found.writer_of(("detector", "score")) == "detector/yolo"
    assert found.writer_of(("seed",)) == "config"


def test_a_file_loaded_at_two_packages_writes_both(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(
        tmp_path,
        {"config.yaml": "train:\n  size: 8\n", "loader/base.yaml": "size: 4\nworkers: 2\n"},
    )
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="loader/base", parent="config", package="train"),
        ResultDefault(config_path="loader/base", parent="config", package="test"),
        ResultDefault(config_path="config", package="", primary=True),
    ]

    found: KeyWriters = writers(directory, loaded)

    assert found.writer_of(("train", "size")) == "config"
    assert found.writer_of(("train", "workers")) == "loader/base"
    assert found.writer_of(("test", "size")) == "loader/base"


def test_keys_of_configs_that_are_not_files_have_no_writer(tmp_path: Path) -> None:
    directory: ConfigDirectory = write(tmp_path, {"config.yaml": "label: x\n"})
    loaded: list[ResultDefault] = [
        ResultDefault(config_path="runtime_schema", parent="config", package="runtime"),
        ResultDefault(config_path="config", package="", primary=True),
    ]

    found: KeyWriters = writers(directory, loaded)

    assert found.writer_of(("runtime", "device")) is None
    assert found.writer_of(("label",)) == "config"

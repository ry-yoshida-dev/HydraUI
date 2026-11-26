from pathlib import Path

import pytest

from hydra_ui_server import ConfigDirectory

CONFIG_DIR: Path = Path(__file__).parent / "conf"
DIRECTORY: ConfigDirectory = ConfigDirectory(CONFIG_DIR)


def test_yaml_files_are_listed_by_relative_path() -> None:
    assert DIRECTORY.list_files() == (
        "augmentation/heavy.yaml",
        "augmentation/light.yaml",
        "config.yaml",
        "model/backbone/base.yaml",
        "model/backbone/large.yaml",
        "model/resnet.yaml",
        "model/vit.yaml",
        "optimizer/adam.yaml",
        "optimizer/sgd.yaml",
    )


def test_config_paths_map_to_their_files() -> None:
    assert DIRECTORY.file_of("model/backbone/base") == "model/backbone/base.yaml"
    assert DIRECTORY.file_of("runtime_schema") is None


def test_listed_files_are_read_as_text() -> None:
    assert DIRECTORY.read("model/vit.yaml") == (CONFIG_DIR / "model" / "vit.yaml").read_text(encoding="utf-8")


@pytest.mark.parametrize("path", ["../conftest.py", "model/../../test_config_directory.py", "model", "missing.yaml"])
def test_paths_outside_the_listed_files_are_refused(path: str) -> None:
    with pytest.raises(FileNotFoundError):
        DIRECTORY.read(path)


def test_links_leading_out_of_the_directory_are_not_listed(tmp_path: Path) -> None:
    root: Path = tmp_path / "conf"
    root.mkdir()
    (root / "config.yaml").write_text("a: 1\n", encoding="utf-8")
    outside: Path = tmp_path / "secret.yaml"
    outside.write_text("token: x\n", encoding="utf-8")
    (root / "linked.yaml").symlink_to(outside)
    assert ConfigDirectory(root).list_files() == ("config.yaml",)

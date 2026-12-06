from pathlib import Path

import pytest

from hydra_ui_server.directory import ConcurrentChangeError, ConfigFile, DirectoryFiles, FileListing

CONFIG_DIR: Path = Path(__file__).parent / "conf"
DIRECTORY: DirectoryFiles = DirectoryFiles(CONFIG_DIR)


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
    listing: FileListing = DIRECTORY.listing()
    assert listing.file_of("model/backbone/base") == "model/backbone/base.yaml"
    assert listing.file_of("runtime_schema") is None
    assert [file.path for file in listing.files(set())] == list(DIRECTORY.list_files())
    assert listing.files({"config.yaml"})[2] == ConfigFile(path="config.yaml", is_in_use=True)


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
    assert DirectoryFiles(root).list_files() == ("config.yaml",)


def test_missing_directories_are_rejected() -> None:
    with pytest.raises(NotADirectoryError):
        DirectoryFiles(CONFIG_DIR / "absent")


def tricky_directory(tmp_path: Path) -> DirectoryFiles:
    root: Path = tmp_path / "conf"
    (root / "model").mkdir(parents=True)
    (root / "hydra").mkdir()
    (root / "nested" / "hydra").mkdir(parents=True)
    (root / ".hidden").mkdir()
    for path in [
        "config.yaml",
        "model/vit.yaml",
        "hydra/help.yaml",
        "nested/hydra/inner.yaml",
        ".hidden/a.yaml",
        ".yaml",
        "other.yml",
        "notes.txt",
    ]:
        (root / path).write_text("a: 1\n", encoding="utf-8")
    (root / "folder.yaml").mkdir()
    outside: Path = tmp_path / "outside"
    outside.mkdir()
    (outside / "secret.yaml").write_text("token: x\n", encoding="utf-8")
    (root / "secret.yaml").symlink_to(outside / "secret.yaml")
    (root / "escape").symlink_to(outside, target_is_directory=True)
    (root / "alias").symlink_to(root / "model", target_is_directory=True)
    (root / "vit_link.yaml").symlink_to(root / "model" / "vit.yaml")
    (root / "broken.yaml").symlink_to(root / "absent.yaml")
    return DirectoryFiles(root)


CANDIDATES: list[str] = [
    "config.yaml",
    "model/vit.yaml",
    "vit_link.yaml",
    "nested/hydra/inner.yaml",
    ".hidden/a.yaml",
    ".yaml",
    "hydra/help.yaml",
    "other.yml",
    "notes.txt",
    "folder.yaml",
    "secret.yaml",
    "escape/secret.yaml",
    "alias/vit.yaml",
    "broken.yaml",
    "Config.yaml",
    "MODEL/vit.yaml",
    "./config.yaml",
    "model/./vit.yaml",
    "model//vit.yaml",
    "model/../config.yaml",
    "../outside/secret.yaml",
    "/etc/hosts.yaml",
    "",
    "model/",
]


def test_files_listed_include_hidden_and_linked_files_inside_the_directory(tmp_path: Path) -> None:
    assert tricky_directory(tmp_path).list_files() == (
        ".hidden/a.yaml",
        ".yaml",
        "config.yaml",
        "model/vit.yaml",
        "nested/hydra/inner.yaml",
        "vit_link.yaml",
    )


@pytest.mark.parametrize("path", CANDIDATES)
def test_exactly_the_listed_files_can_be_read_and_written(tmp_path: Path, path: str) -> None:
    directory: DirectoryFiles = tricky_directory(tmp_path)
    if path in directory.list_files():
        assert directory.read(path) == "a: 1\n"
        directory.write(path, "a: 2\n", "a: 1\n")
        assert directory.read(path) == "a: 2\n"
        return
    with pytest.raises(FileNotFoundError):
        directory.read(path)
    with pytest.raises(FileNotFoundError):
        directory.write(path, "a: 2\n", "a: 1\n")
    assert (tmp_path / "outside" / "secret.yaml").read_text(encoding="utf-8") == "token: x\n"


def test_a_linked_file_inside_the_directory_is_written_through_its_link(tmp_path: Path) -> None:
    directory: DirectoryFiles = tricky_directory(tmp_path)
    directory.write("vit_link.yaml", "a: 2\n", "a: 1\n")
    assert (tmp_path / "conf" / "vit_link.yaml").is_symlink()
    assert (tmp_path / "conf" / "model" / "vit.yaml").read_text(encoding="utf-8") == "a: 2\n"
    assert directory.read("model/vit.yaml") == "a: 2\n"


def test_a_file_changed_after_it_was_read_is_not_overwritten(tmp_path: Path) -> None:
    directory: DirectoryFiles = tricky_directory(tmp_path)
    (tmp_path / "conf" / "config.yaml").write_text("a: 3\n", encoding="utf-8")
    with pytest.raises(ConcurrentChangeError):
        directory.write("config.yaml", "a: 2\n", "a: 1\n")
    assert directory.read("config.yaml") == "a: 3\n"
    assert sorted(path.name for path in (tmp_path / "conf").iterdir() if path.name.endswith(".tmp")) == []


def test_a_written_file_keeps_its_permissions(tmp_path: Path) -> None:
    directory: DirectoryFiles = tricky_directory(tmp_path)
    (tmp_path / "conf" / "config.yaml").chmod(0o600)
    directory.write("config.yaml", "a: 2\n", "a: 1\n")
    assert (tmp_path / "conf" / "config.yaml").stat().st_mode & 0o777 == 0o600

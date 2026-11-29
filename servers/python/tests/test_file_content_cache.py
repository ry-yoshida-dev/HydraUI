import os
from pathlib import Path

from hydra_ui_server import ConfigDirectory
from hydra_ui_server.directory import FileContentCache


def test_unchanged_files_are_not_loaded_again(tmp_path: Path) -> None:
    (tmp_path / "config.yaml").write_text("a: ${b}\nb: 1\n", encoding="utf-8")
    cache: FileContentCache = FileContentCache(ConfigDirectory(tmp_path))

    first: object = cache.content("config.yaml")

    assert first == {"a": "${b}", "b": 1}
    assert cache.content("config.yaml") is first


def test_changed_files_are_loaded_again(tmp_path: Path) -> None:
    file: Path = tmp_path / "config.yaml"
    file.write_text("a: 1\n", encoding="utf-8")
    cache: FileContentCache = FileContentCache(ConfigDirectory(tmp_path))
    cache.content("config.yaml")
    status: os.stat_result = file.stat()

    file.write_text("a: 2\n", encoding="utf-8")
    os.utime(file, ns=(status.st_atime_ns, status.st_mtime_ns + 1_000_000))
    assert cache.content("config.yaml") == {"a": 2}

    file.write_text("a: 30\n", encoding="utf-8")
    os.utime(file, ns=(status.st_atime_ns, status.st_mtime_ns + 1_000_000))
    assert cache.content("config.yaml") == {"a": 30}

import os
from pathlib import Path

from hydra_ui_server.directory import FileStamp


def test_a_stamp_changes_with_the_size_and_modification_time(tmp_path: Path) -> None:
    file: Path = tmp_path / "a.yaml"
    file.write_text("a: 1\n", encoding="utf-8")
    first: FileStamp | None = FileStamp.from_path(file)
    assert first is not None
    assert FileStamp.from_path(file) == first
    file.write_text("a: 12\n", encoding="utf-8")
    assert FileStamp.from_path(file) != first
    os.utime(file, ns=(first.modified_ns, first.modified_ns + 1))
    assert FileStamp.from_path(file) == FileStamp(modified_ns=first.modified_ns + 1, size=6)


def test_a_missing_file_has_no_stamp(tmp_path: Path) -> None:
    assert FileStamp.from_path(tmp_path / "missing.yaml") is None

import json
from pathlib import Path
from typing import cast

import pytest

from hydra_ui_server.editing import EditScope
from hydra_ui_server.explanations import MarkdownDirectory
from hydra_ui_server.protocol import ResponseEncoder
from hydra_ui_server.serving import FileMessageWriter


def decoded(message: str) -> dict[str, object]:
    body: object = json.loads(message)
    assert isinstance(body, dict)
    return cast(dict[str, object], body)


def test_reads_carry_the_explanation_and_edits_leave_it_out(tmp_path: Path) -> None:
    (tmp_path / "a.md").write_text("# A\n", encoding="utf-8")
    writer: FileMessageWriter = FileMessageWriter(ResponseEncoder(), EditScope.FULL, MarkdownDirectory(tmp_path))
    assert decoded(writer.read(1, "a.yaml", "x: 1\n"))["doc"] == "# A\n"
    assert "doc" not in decoded(writer.edited(2, "a.yaml", "x: 1\n"))


def test_a_file_that_is_not_yaml_is_still_sent_without_entries() -> None:
    writer: FileMessageWriter = FileMessageWriter(ResponseEncoder(), EditScope.VALUES, None)
    body: dict[str, object] = decoded(writer.read(1, "a.yaml", "a: [1\n"))
    assert body["entries"] is None
    assert body["text"] == "a: [1\n"
    assert body["editScope"] == "values"


def test_a_file_is_sent_without_its_explanation_when_the_explanation_cannot_be_read(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    def unreadable(directory: MarkdownDirectory, path: str) -> str | None:
        raise PermissionError("cannot read the docs")

    monkeypatch.setattr(MarkdownDirectory, "read_for", unreadable)
    writer: FileMessageWriter = FileMessageWriter(ResponseEncoder(), EditScope.FULL, MarkdownDirectory(tmp_path))
    body: dict[str, object] = decoded(writer.read(1, "a.yaml", "x: 1\n"))
    assert body["doc"] is None
    assert body["type"] == "file"

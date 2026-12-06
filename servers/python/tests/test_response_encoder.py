import json

import pytest

from hydra_ui_server.content import JsonValue
from hydra_ui_server.editing import EditScope
from hydra_ui_server.protocol import FileSnapshot, ResponseEncoder

ENCODER: ResponseEncoder = ResponseEncoder()
DOCUMENT: dict[str, JsonValue] = {"overrides": ["model=vit"], "name": "日本語"}


def decode(message: str) -> object:
    return json.loads(message)


def test_composed_carries_the_document() -> None:
    assert decode(ENCODER.composed(3, DOCUMENT)) == {"type": "composed", "requestId": 3, "document": DOCUMENT}
    assert decode(ENCODER.composed(None, DOCUMENT)) == {"type": "composed", "requestId": None, "document": DOCUMENT}


def test_file_carries_its_text_revision_entries_and_edit_scope() -> None:
    snapshot: FileSnapshot = FileSnapshot(
        path="a.yaml", text="a: 1\n", revision="abc", entries=None, edit_scope=EditScope.VALUES
    )
    assert decode(ENCODER.read_file(4, snapshot, "# A\n")) == {
        "type": "file",
        "requestId": 4,
        "path": "a.yaml",
        "text": "a: 1\n",
        "revision": "abc",
        "entries": None,
        "editScope": "values",
        "doc": "# A\n",
    }
    edited: object = decode(ENCODER.edited_file(4, snapshot))
    assert isinstance(edited, dict)
    assert "doc" not in edited


def test_changed_names_the_files() -> None:
    assert decode(ENCODER.changed(("a.yaml", "b/c.yaml"))) == {
        "type": "changed",
        "requestId": None,
        "paths": ["a.yaml", "b/c.yaml"],
    }


def test_failed_carries_the_reason() -> None:
    assert decode(ENCODER.failed(None, "bad")) == {"type": "failed", "requestId": None, "message": "bad"}


def test_compose_failed_carries_the_reason_and_answers_no_request() -> None:
    assert decode(ENCODER.compose_failed("bad")) == {"type": "composeFailed", "message": "bad"}


def test_text_is_not_escaped_to_ascii() -> None:
    assert "日本語" in ENCODER.composed(1, DOCUMENT)


def test_non_finite_numbers_are_refused() -> None:
    with pytest.raises(ValueError):
        ENCODER.composed(1, {"value": float("nan")})

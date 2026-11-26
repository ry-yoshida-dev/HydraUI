from pathlib import Path

import pytest

from hydra_ui_server import EditOperation, EntryType, FileEdit, FileEditError, JsonValue, YamlContent

EXAMPLE_CONFIG_DIR: Path = Path(__file__).parent.parent / "examples" / "conf"

TEXT: str = """defaults:
  - backbone: cspdarknet
  - _self_

# Detector settings
name: yolo  # model name
input_size: 640
ratio: 1.0
is_half: true
classes: [person, car]
thresholds:
  score: 0.25  # lowest score kept
  per_class:
    person: ${..score}
anchors:
  - 8
  - 16
"""


def edit(operation: EditOperation, key: str, entry_type: EntryType | None = None, value: JsonValue = None) -> FileEdit:
    return FileEdit(operation=operation, key=tuple(key.split(".")), entry_type=entry_type, value=value)


def test_entries_follow_the_file_with_types_and_comments() -> None:
    entries: list[JsonValue] | None = YamlContent(TEXT).entries()

    assert entries is not None
    assert entries[0] == {
        "key": "defaults",
        "kind": "value",
        "type": "other",
        "value": [{"backbone": "cspdarknet"}, "_self_"],
        "comment": None,
    }
    assert entries[1] == {"key": "name", "kind": "value", "type": "string", "value": "yolo", "comment": "model name"}
    assert [entry["type"] for entry in entries[2:6] if isinstance(entry, dict)] == [
        "integer",
        "float",
        "boolean",
        "list",
    ]
    assert entries[6] == {
        "key": "thresholds",
        "kind": "mapping",
        "comment": None,
        "entries": [
            {"key": "score", "kind": "value", "type": "float", "value": 0.25, "comment": "lowest score kept"},
            {
                "key": "per_class",
                "kind": "mapping",
                "comment": None,
                "entries": [
                    {"key": "person", "kind": "value", "type": "string", "value": "${..score}", "comment": None}
                ],
            },
        ],
    }


def test_files_without_edits_are_written_back_unchanged() -> None:
    for file in sorted(EXAMPLE_CONFIG_DIR.rglob("*.yaml")):
        text: str = file.read_text(encoding="utf-8")
        assert YamlContent(text).edited([]) == text, file


def test_setting_values_changes_only_their_lines() -> None:
    edited: str = YamlContent(TEXT).edited(
        [
            edit(EditOperation.SET, "thresholds.score", EntryType.FLOAT, 0.3),
            edit(EditOperation.SET, "input_size", EntryType.INTEGER, 800),
            edit(EditOperation.SET, "ratio", EntryType.FLOAT, 2),
            edit(EditOperation.SET, "classes", EntryType.LIST, ["person", "car", "bus"]),
            edit(EditOperation.SET, "anchors", EntryType.LIST, [8, 32]),
        ]
    )

    assert edited == TEXT.replace("score: 0.25  #", "score: 0.3   #").replace("640", "800").replace(
        "ratio: 1.0", "ratio: 2.0"
    ).replace("[person, car]", "[person, car, bus]").replace("  - 16\n", "  - 32\n")


def test_added_keys_go_last_in_their_mapping() -> None:
    edited: str = YamlContent(TEXT).edited(
        [
            edit(EditOperation.ADD, "thresholds.iou", EntryType.FLOAT, 0.45),
            edit(EditOperation.ADD, "augment", EntryType.MAPPING),
            edit(EditOperation.ADD, "augment.flip", EntryType.BOOLEAN, False),
            edit(EditOperation.ADD, "tags", EntryType.LIST, ["a", "b"]),
            edit(EditOperation.ADD, "note", EntryType.NULL),
        ]
    )

    assert (
        edited
        == TEXT.replace("    person: ${..score}\n", "    person: ${..score}\n  iou: 0.45\n")
        + "augment:\n  flip: false\ntags: [a, b]\nnote:\n"
    )


def test_removed_keys_take_what_is_under_them() -> None:
    edited: str = YamlContent(TEXT).edited(
        [edit(EditOperation.REMOVE, "thresholds.per_class"), edit(EditOperation.REMOVE, "anchors")]
    )

    assert edited == TEXT.replace("  per_class:\n    person: ${..score}\n", "").replace("anchors:\n  - 8\n  - 16\n", "")


def test_an_empty_file_takes_new_keys() -> None:
    content: YamlContent = YamlContent("")

    assert content.entries() == []
    assert content.edited([edit(EditOperation.ADD, "seed", EntryType.INTEGER, 7)]) == "seed: 7\n"


@pytest.mark.parametrize(
    ("failing", "message"),
    [
        (edit(EditOperation.SET, "missing", EntryType.INTEGER, 1), "missing is not in the file"),
        (edit(EditOperation.SET, "thresholds", EntryType.INTEGER, 1), "thresholds holds keys"),
        (edit(EditOperation.ADD, "name", EntryType.STRING, "x"), "name is already in the file"),
        (edit(EditOperation.REMOVE, "thresholds.iou"), "thresholds.iou is not in the file"),
        (edit(EditOperation.ADD, "name.inner", EntryType.INTEGER, 1), "name does not hold keys"),
        (edit(EditOperation.ADD, "absent.inner", EntryType.INTEGER, 1), "absent is not in the file"),
        (edit(EditOperation.SET, "input_size", EntryType.INTEGER, 1.5), "not a valid integer"),
        (edit(EditOperation.SET, "is_half", EntryType.BOOLEAN, "yes"), "not a valid boolean"),
        (edit(EditOperation.SET, "classes", EntryType.LIST, [{"a": 1}]), "not a valid list"),
    ],
)
def test_edits_that_do_not_fit_the_file_are_refused(failing: FileEdit, message: str) -> None:
    with pytest.raises(FileEditError, match=message):
        YamlContent(TEXT).edited([failing])


def test_files_that_are_not_a_mapping_cannot_be_edited() -> None:
    content: YamlContent = YamlContent("- a\n- b\n")

    assert content.entries() is None
    with pytest.raises(FileEditError, match="top level"):
        content.edited([edit(EditOperation.ADD, "a", EntryType.INTEGER, 1)])


def test_text_that_is_not_yaml_is_refused() -> None:
    with pytest.raises(FileEditError, match="not valid YAML"):
        YamlContent("a: [1, 2\n")


def test_edits_need_a_key_and_a_type_they_can_write() -> None:
    with pytest.raises(ValueError, match="non-empty"):
        FileEdit(operation=EditOperation.REMOVE, key=())
    with pytest.raises(ValueError, match="needs a type"):
        FileEdit(operation=EditOperation.ADD, key=("a",), entry_type=EntryType.OTHER)
    with pytest.raises(ValueError, match="cannot be set|can be added or removed"):
        FileEdit(operation=EditOperation.SET, key=("a",), entry_type=EntryType.MAPPING)


def test_the_revision_changes_with_the_text() -> None:
    assert YamlContent(TEXT).revision == YamlContent.revision_of(TEXT)
    assert YamlContent.revision_of(TEXT) != YamlContent.revision_of(TEXT + "\n")

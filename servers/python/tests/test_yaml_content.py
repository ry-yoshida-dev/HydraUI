from dataclasses import replace
from pathlib import Path

import pytest
from omegaconf import OmegaConf

from hydra_ui_server.content import JsonValue
from hydra_ui_server.editing import (
    EditOperation,
    EntryType,
    FileEdit,
    FileEditError,
    FileEntry,
    InvalidYamlError,
    LeadingComments,
    MappingEntry,
    ReferenceEdit,
    ReferenceOperation,
    ValueEntry,
    YamlContent,
)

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


def without_layouts(entries: tuple[FileEntry, ...]) -> tuple[FileEntry, ...]:
    return tuple(
        replace(entry, layout=None, entries=without_layouts(entry.entries))
        if isinstance(entry, MappingEntry)
        else replace(entry, layout=None)
        for entry in entries
    )


def values_of(entries: tuple[FileEntry, ...] | None) -> dict[str, tuple[EntryType, JsonValue]]:
    assert entries is not None
    return {entry.key: (entry.entry_type, entry.value) for entry in entries if isinstance(entry, ValueEntry)}


def test_entries_follow_the_file_with_types_and_comments() -> None:
    entries: tuple[FileEntry, ...] | None = YamlContent(TEXT).entries()

    assert entries is not None
    assert without_layouts(entries[:2]) == (
        ValueEntry("defaults", None, EntryType.OTHER, [{"backbone": "cspdarknet"}, "_self_"], None),
        ValueEntry("name", "model name", EntryType.STRING, "yolo", None),
    )
    assert [entry.entry_type for entry in entries[2:6] if isinstance(entry, ValueEntry)] == [
        EntryType.INTEGER,
        EntryType.FLOAT,
        EntryType.BOOLEAN,
        EntryType.LIST,
    ]
    assert without_layouts(entries[6:7]) == (
        MappingEntry(
            "thresholds",
            None,
            (
                ValueEntry("score", "lowest score kept", EntryType.FLOAT, 0.25, None),
                MappingEntry(
                    "per_class", None, (ValueEntry("person", None, EntryType.STRING, "${..score}", None),), None
                ),
            ),
            None,
        ),
    )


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

    assert content.entries() == ()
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
    with pytest.raises(InvalidYamlError, match="not valid YAML"):
        YamlContent("a: [1, 2\n")


def test_the_revision_changes_with_the_text() -> None:
    assert YamlContent.revision_of(TEXT) == YamlContent.revision_of(str(TEXT))
    assert YamlContent.revision_of(TEXT) != YamlContent.revision_of(TEXT + "\n")


def test_non_finite_floats_are_floats_as_javascript_prints_them() -> None:
    assert values_of(YamlContent("low: -.inf\nodd: .nan\n").entries()) == {
        "low": (EntryType.FLOAT, "-Infinity"),
        "odd": (EntryType.FLOAT, "NaN"),
    }


def test_non_finite_floats_round_trip() -> None:
    text: str = "low: -.inf\nhigh: 1.0\n"
    edited: str = YamlContent(text).edited(
        [
            FileEdit(EditOperation.SET, ("high",), EntryType.FLOAT, "Infinity"),
            FileEdit(EditOperation.ADD, ("odd",), EntryType.FLOAT, "NaN"),
        ]
    )
    assert edited == "low: -.inf\nhigh: .inf\nodd: .nan\n"
    with pytest.raises(FileEditError, match="not a valid float"):
        YamlContent(text).edited([FileEdit(EditOperation.SET, ("high",), EntryType.FLOAT, "inf")])


def test_values_are_typed_as_hydra_reads_them() -> None:
    entries: tuple[FileEntry, ...] | None = YamlContent(
        "flag: yes\noff_switch: off\nduration: 1:30\nquoted: 'yes'\nbig: 1_000\ndate: 2024-01-01\n"
    ).entries()
    assert values_of(entries) == {
        "flag": (EntryType.BOOLEAN, True),
        "off_switch": (EntryType.BOOLEAN, False),
        "duration": (EntryType.INTEGER, 90),
        "quoted": (EntryType.STRING, "yes"),
        "big": (EntryType.INTEGER, 1000),
        "date": (EntryType.STRING, "2024-01-01"),
    }


def test_values_merged_in_with_an_anchor_stay_with_their_keys() -> None:
    entries: tuple[FileEntry, ...] | None = YamlContent(
        "base: &b\n  x: 1\n  y: a\nderived:\n  <<: *b\n  z: true\n"
    ).entries()
    assert entries is not None
    derived: FileEntry = entries[1]
    assert isinstance(derived, MappingEntry)
    assert values_of(derived.entries) == {
        "z": (EntryType.BOOLEAN, True),
        "x": (EntryType.INTEGER, 1),
        "y": (EntryType.STRING, "a"),
    }
    # Keys merged in are not written under the key merging them.
    assert [entry.layout is not None for entry in derived.entries] == [True, False, False]


@pytest.mark.parametrize("value", ["yes", "No", "on", "OFF", "y", "1:30", "0x1F", "1_000", "", "null", "1e3"])
def test_strings_hydra_would_read_as_another_type_are_quoted(value: str) -> None:
    edited: str = YamlContent("name: plain\n").edited(
        [
            FileEdit(EditOperation.SET, ("name",), EntryType.STRING, value),
            FileEdit(EditOperation.ADD, (value or "blank",), EntryType.OTHER, {value: [value]}),
        ]
    )
    read: object = OmegaConf.to_container(OmegaConf.create(edited))
    assert read == {"name": value, value or "blank": {value: [value]}}


def test_options_hydra_would_read_as_another_type_are_quoted() -> None:
    edited: str = YamlContent("defaults:\n  - mode: auto\n").edited(
        [
            ReferenceEdit(ReferenceOperation.CHOOSE, "mode", "on"),
            ReferenceEdit(ReferenceOperation.INCLUDE, "switch", "off"),
        ]
    )
    assert edited == "defaults:\n  - mode: 'on'\n  - switch: 'off'\n"


REFERENCES: str = """defaults:
  - runtime_schema
  - source: file  # where frames come from
  - sink@output: overlay
  - _self_

seed: 7
"""


def test_references_take_another_option_keeping_comments() -> None:
    edited: str = YamlContent(REFERENCES).edited([ReferenceEdit(ReferenceOperation.CHOOSE, "source", "rtsp")])
    assert edited == REFERENCES.replace("source: file", "source: rtsp")


def test_included_references_go_before_self() -> None:
    edited: str = YamlContent(REFERENCES).edited([ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack")])
    assert edited == REFERENCES.replace("  - _self_", "  - tracker: bytetrack\n  - _self_")


def test_excluded_references_leave_the_list() -> None:
    edited: str = YamlContent(REFERENCES).edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "sink@output")])
    assert edited == REFERENCES.replace("  - sink@output: overlay\n", "")


def test_a_file_without_defaults_gets_a_list_ending_with_self() -> None:
    edited: str = YamlContent("seed: 7\n").edited([ReferenceEdit(ReferenceOperation.INCLUDE, "source", "file")])
    assert edited == "defaults:\n  - source: file\n  - _self_\nseed: 7\n"


@pytest.mark.parametrize(
    ("failing", "message"),
    [
        (ReferenceEdit(ReferenceOperation.CHOOSE, "tracker", "deepsort"), "tracker is not in the defaults list"),
        (ReferenceEdit(ReferenceOperation.EXCLUDE, "tracker"), "tracker is not in the defaults list"),
        (ReferenceEdit(ReferenceOperation.INCLUDE, "source", "camera"), "source is already in the defaults list"),
    ],
)
def test_reference_edits_that_do_not_fit_the_list_are_refused(failing: ReferenceEdit, message: str) -> None:
    with pytest.raises(FileEditError, match=message):
        YamlContent(REFERENCES).edited([failing])


def test_reference_edits_need_a_defaults_list() -> None:
    with pytest.raises(FileEditError, match="no defaults list"):
        YamlContent("seed: 7\n").edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "source")])


def test_lines_no_edit_touches_stay_as_written() -> None:
    text: str = "empty: ~\nsizes: [1,2]\nwidth:   1   # spaced\nseed: 7\n"
    edited: str = YamlContent(text).edited([edit(EditOperation.SET, "seed", EntryType.INTEGER, 8)])
    assert edited == text.replace("seed: 7", "seed: 8")


def test_line_endings_are_kept() -> None:
    edited: str = YamlContent("a: 1\r\nb: 2\r\n").edited([edit(EditOperation.SET, "b", EntryType.INTEGER, 3)])
    assert edited == "a: 1\r\nb: 3\r\n"


COMMENTED: str = """# @package _global_
seed: 7
# about name
name: yolo

# about size
size: 640
"""


def test_removed_keys_take_their_comments_and_leave_the_next_ones() -> None:
    assert YamlContent(COMMENTED).edited([edit(EditOperation.REMOVE, "name")]) == COMMENTED.replace(
        "# about name\nname: yolo\n", ""
    )
    assert YamlContent(COMMENTED).edited([edit(EditOperation.REMOVE, "seed")]) == COMMENTED.replace("seed: 7\n", "")


def test_added_keys_go_after_the_last_line_of_their_mapping() -> None:
    text: str = "model:\n  depth: 12\n\n# about size\nsize: 640\n"
    edited: str = YamlContent(text).edited([edit(EditOperation.ADD, "model.width", EntryType.INTEGER, 768)])
    assert edited == text.replace("  depth: 12\n", "  depth: 12\n  width: 768\n")


def test_block_scalars_are_never_cut() -> None:
    text: str = "note: |+\n  text\n  # not a comment\n\nseed: 7\n"
    edited: str = YamlContent(text).edited([edit(EditOperation.ADD, "size", EntryType.INTEGER, 640)])
    assert edited == text + "size: 640\n"


@pytest.mark.parametrize("key", ["defaults", "defaults.extra"])
@pytest.mark.parametrize("operation", [EditOperation.SET, EditOperation.ADD, EditOperation.REMOVE])
def test_the_defaults_list_is_not_edited_as_a_key(operation: EditOperation, key: str) -> None:
    with pytest.raises(FileEditError, match="defaults list"):
        YamlContent(REFERENCES).edited([edit(operation, key, EntryType.LIST, ["_self_"])])
    with pytest.raises(FileEditError, match="defaults list"):
        YamlContent(REFERENCES).edited([edit(EditOperation.SET, "defaults", EntryType.OTHER, [{"source": "file"}])])


LISTED: str = """defaults:
  # where frames come from
  - source: file  # local files
  # what is detected
  - detector: yolo

# Seed of every random choice
seed: 7
"""


def test_excluded_references_take_their_comments_and_leave_the_next_ones() -> None:
    first: str = YamlContent(LISTED).edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "source")])
    assert first == LISTED.replace("  # where frames come from\n  - source: file  # local files\n", "")
    last: str = YamlContent(LISTED).edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "detector")])
    assert last == LISTED.replace("  # what is detected\n  - detector: yolo\n", "")


def test_included_references_go_after_the_last_entry_above_the_next_comments() -> None:
    edited: str = YamlContent(LISTED).edited([ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack")])
    assert edited == LISTED.replace("  - detector: yolo\n", "  - detector: yolo\n  - tracker: bytetrack\n")
    with_self: str = "defaults:\n  - source: file\n  # the file's own keys\n  - _self_\nseed: 7\n"
    assert YamlContent(with_self).edited(
        [ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack")]
    ) == with_self.replace("  - source: file\n", "  - source: file\n  - tracker: bytetrack\n")


def test_files_with_a_header_get_their_defaults_list_below_it() -> None:
    edited: str = YamlContent("# @package _global_\nseed: 7\n").edited(
        [ReferenceEdit(ReferenceOperation.INCLUDE, "source", "file")]
    )
    assert edited == "# @package _global_\ndefaults:\n  - source: file\n  - _self_\nseed: 7\n"


def test_an_empty_defaults_key_gets_a_list_ending_with_self() -> None:
    edited: str = YamlContent("defaults:\nseed: 7\n").edited(
        [ReferenceEdit(ReferenceOperation.INCLUDE, "source", "file")]
    )
    assert edited == "defaults:\n  - source: file\n  - _self_\nseed: 7\n"


def test_flow_style_lists_stay_inline() -> None:
    edited: str = YamlContent("defaults: [source: file, _self_]\nseed: 7\n").edited(
        [ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack")]
    )
    assert edited == "defaults: [source: file, tracker: bytetrack, _self_]\nseed: 7\n"


KEYWORDS: str = """defaults:
  - override hydra/launcher: basic
  - optional db: mysql
  - sink@output: overlay
  - _self_
"""


def test_references_are_found_by_group_and_package_whatever_their_keywords() -> None:
    edited: str = YamlContent(KEYWORDS).edited(
        [
            ReferenceEdit(ReferenceOperation.CHOOSE, "hydra/launcher", "joblib"),
            ReferenceEdit(ReferenceOperation.CHOOSE, "db", "postgres"),
            ReferenceEdit(ReferenceOperation.EXCLUDE, "sink@output"),
            ReferenceEdit(ReferenceOperation.INCLUDE, "sink@preview", "video"),
        ]
    )
    assert edited == (
        "defaults:\n  - override hydra/launcher: joblib\n  - optional db: postgres\n  - sink@preview: video\n"
        + "  - _self_\n"
    )
    for present in ("db", "override db", "optional db"):
        with pytest.raises(FileEditError, match="already in the defaults list"):
            YamlContent(KEYWORDS).edited([ReferenceEdit(ReferenceOperation.INCLUDE, present, "sqlite")])
    with pytest.raises(FileEditError, match="sink is not in the defaults list"):
        YamlContent(KEYWORDS).edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "sink")])


def test_references_selecting_several_options_cannot_be_chosen() -> None:
    with pytest.raises(FileEditError, match="several options"):
        YamlContent("defaults:\n  - server/db: [mysql, sqlite]\n").edited(
            [ReferenceEdit(ReferenceOperation.CHOOSE, "server/db", "mysql")]
        )


def test_added_keys_go_before_a_sibling_with_their_comment() -> None:
    edited: str = YamlContent(COMMENTED).edited(
        [
            FileEdit(EditOperation.ADD, ("ratio",), EntryType.FLOAT, 0.5, before="name", comment="kept aspect"),
            FileEdit(EditOperation.ADD, ("tags",), EntryType.LIST, ["a"], comment="labels"),
        ]
    )
    assert edited == COMMENTED.replace("seed: 7\n", "seed: 7\nratio: 0.5  # kept aspect\n") + "tags: [a]  # labels\n"
    with pytest.raises(FileEditError, match="absent is not in the file"):
        YamlContent(COMMENTED).edited([FileEdit(EditOperation.ADD, ("ratio",), EntryType.FLOAT, 0.5, before="absent")])


def test_other_values_are_written_whole_as_yaml() -> None:
    text: str = "inline: [1, 2]\nblock:\n  - 1\nseed: 7\n"
    edited: str = YamlContent(text).edited(
        [
            FileEdit(EditOperation.SET, ("inline",), EntryType.OTHER, [{"a": 1}]),
            FileEdit(EditOperation.SET, ("block",), EntryType.OTHER, [{"a": [1, "b"]}]),
            FileEdit(EditOperation.SET, ("seed",), EntryType.OTHER, "seven"),
            FileEdit(EditOperation.ADD, ("augment",), EntryType.OTHER, {"flip": True, "scales": [1, 2]}),
        ]
    )
    assert edited == (
        "inline: [{a: 1}]\nblock:\n  - a:\n      - 1\n      - b\nseed: seven\naugment:\n  flip: true\n  scales:\n"
        + "    - 1\n    - 2\n"
    )


def test_included_references_keep_their_keywords_and_go_before_an_entry() -> None:
    edited: str = YamlContent(KEYWORDS).edited(
        [
            ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack", key="optional tracker", before="db"),
            ReferenceEdit(ReferenceOperation.INCLUDE, "model@net", "vit", before="_self_"),
        ]
    )
    assert edited == KEYWORDS.replace(
        "  - optional db: mysql\n", "  - optional tracker: bytetrack\n  - optional db: mysql\n"
    ).replace("  - _self_\n", "  - model@net: vit\n  - _self_\n")
    with pytest.raises(FileEditError, match="absent is not in the defaults list"):
        YamlContent(KEYWORDS).edited([ReferenceEdit(ReferenceOperation.INCLUDE, "model", "vit", before="absent")])
    with pytest.raises(FileEditError, match="_self_ is not in the defaults list"):
        YamlContent("defaults:\n  - db: mysql\n").edited(
            [ReferenceEdit(ReferenceOperation.INCLUDE, "model", "vit", before="_self_")]
        )


def test_references_before_self_go_above_the_comments_of_self() -> None:
    text: str = "defaults:\n  # own keys first\n  - _self_\n  - db: mysql\n"
    edited: str = YamlContent(text).edited([ReferenceEdit(ReferenceOperation.INCLUDE, "model", "vit")])
    assert edited == text.replace("defaults:\n", "defaults:\n  - model: vit\n")


def test_inline_lists_keep_how_the_file_writes_mappings_of_one_key() -> None:
    braced: str = "sizes: [{a: 1}]\nseed: 7\n"
    assert (
        YamlContent(braced).edited([FileEdit(EditOperation.SET, ("sizes",), EntryType.OTHER, [{"a": 1}, {"b": 2}])])
        == "sizes: [{a: 1}, {b: 2}]\nseed: 7\n"
    )
    bare: str = "sizes: [a: 1]\nseed: 7\n"
    assert (
        YamlContent(bare).edited([FileEdit(EditOperation.SET, ("sizes",), EntryType.OTHER, [{"a": 1}, {"b": 2}])])
        == "sizes: [a: 1, b: 2]\nseed: 7\n"
    )


def test_added_keys_take_their_comment_lines_and_spacing_as_given() -> None:
    edited: str = YamlContent(COMMENTED).edited(
        [
            FileEdit(
                EditOperation.ADD,
                ("ratio",),
                EntryType.FLOAT,
                0.5,
                before="name",
                comment="kept aspect",
                comment_spacing=4,
                leading_comments=LeadingComments(("#raw", "## Aspect  ratio")),
            ),
            FileEdit(EditOperation.ADD, ("thresholds",), EntryType.MAPPING),
            FileEdit(
                EditOperation.ADD,
                ("thresholds", "iou"),
                EntryType.FLOAT,
                0.45,
                comment="overlap",
                comment_spacing=1,
                leading_comments=LeadingComments(("# merged boxes",)),
            ),
        ]
    )
    assert (
        edited
        == COMMENTED.replace("seed: 7\n", "seed: 7\n#raw\n## Aspect  ratio\nratio: 0.5    # kept aspect\n")
        + "thresholds:\n  # merged boxes\n  iou: 0.45 # overlap\n"
    )


def test_removing_and_adding_back_a_key_with_its_comments_restores_the_text() -> None:
    removed: str = YamlContent(COMMENTED).edited([edit(EditOperation.REMOVE, "name")])
    restored: str = YamlContent(removed).edited(
        [
            FileEdit(
                EditOperation.ADD,
                ("name",),
                EntryType.STRING,
                "yolo",
                before="size",
                leading_comments=LeadingComments(("# about name",)),
            )
        ]
    )
    assert restored == COMMENTED


def test_included_references_go_after_an_entry_with_their_comment_lines() -> None:
    text: str = "defaults:\n  - _self_\n  # the database\n  - db: mysql\n"
    edited: str = YamlContent(text).edited(
        [
            ReferenceEdit(
                ReferenceOperation.INCLUDE,
                "model",
                "vit",
                after="db",
                leading_comments=LeadingComments(("# the model",)),
            ),
            ReferenceEdit(ReferenceOperation.INCLUDE, "cache", "none", after="_self_"),
        ]
    )
    assert edited == "defaults:\n  - _self_\n  - cache: none\n  # the database\n  - db: mysql\n  # the model\n" + (
        "  - model: vit\n"
    )
    excluded: str = YamlContent(text).edited([ReferenceEdit(ReferenceOperation.EXCLUDE, "db")])
    assert (
        YamlContent(excluded).edited(
            [
                ReferenceEdit(
                    ReferenceOperation.INCLUDE,
                    "db",
                    "mysql",
                    after="_self_",
                    leading_comments=LeadingComments(("# the database",)),
                )
            ]
        )
        == text
    )
    with pytest.raises(FileEditError, match="absent is not in the defaults list"):
        YamlContent(text).edited([ReferenceEdit(ReferenceOperation.INCLUDE, "model", "vit", after="absent")])


def test_values_are_read_as_written_by_their_key() -> None:
    content: YamlContent = YamlContent("a:\n  b: ${oc.env:HOME}\n  c: [1, 2]\n1: one\n")
    assert content.value_at(("a", "b")) == "${oc.env:HOME}"
    assert content.value_at(("a", "c")) == [1, 2]
    assert content.value_at(("1",)) == "one"
    assert content.value_at(("a", "missing")) is None
    assert content.value_at(("a", "b", "deeper")) is None

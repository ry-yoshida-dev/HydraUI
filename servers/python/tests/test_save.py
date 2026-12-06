import pytest

from hydra_ui_server.content import JsonValue
from hydra_ui_server.editing import (
    EditOperation,
    EditScope,
    EntryType,
    FileEdit,
    FileEditError,
    FileEditor,
    LeadingComments,
    ReferenceEdit,
    ReferenceOperation,
    YamlContent,
)

TEXT: str = (
    "defaults:\n  - backbone: base\n  - _self_\n\nname: vit\nsizes: [1, 2]\nratio: 0.5\nlayers:\n  - {depth: 1}\n"
)
REVISION: str = YamlContent.revision_of(TEXT)


class Options:
    def __init__(self) -> None:
        self.asked: list[str] = []

    def options_of(self, group: str) -> tuple[str, ...]:
        self.asked.append(group)
        return {"model/backbone": ("base", "large"), "model/head": ("linear",)}.get(group, ())


def edited(scope: EditScope, edits: list[FileEdit | ReferenceEdit], text: str = TEXT) -> str:
    return FileEditor(scope, Options()).edited("model/vit.yaml", text, YamlContent.revision_of(text), edits)


def test_edits_are_made_on_the_revision_read() -> None:
    edit: FileEdit = FileEdit(EditOperation.SET, ("ratio",), EntryType.FLOAT, 0.7)
    assert "ratio: 0.7" in edited(EditScope.FULL, [edit])
    with pytest.raises(FileEditError, match="changed after it was read"):
        FileEditor(EditScope.FULL, Options()).edited("model/vit.yaml", TEXT, "stale", [edit])


def test_the_scope_is_checked_before_the_revision() -> None:
    remove: FileEdit = FileEdit(EditOperation.REMOVE, ("ratio",))
    with pytest.raises(FileEditError, match="does not allow remove"):
        FileEditor(EditScope.VALUES, Options()).edited("model/vit.yaml", TEXT, "stale", [remove])


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("name", {"depth": 2}),
        ("name", [1, {"a": 1}]),
        ("layers", [{"depth": 1}, {"depth": 2}]),
        ("layers", [{"width": 1}]),
        ("layers", 3),
    ],
)
def test_the_values_scope_refuses_values_that_change_the_keys(key: str, value: JsonValue) -> None:
    edit: FileEdit = FileEdit(EditOperation.SET, (key,), EntryType.OTHER, value)
    with pytest.raises(FileEditError, match="keeps the keys of the file"):
        edited(EditScope.VALUES, [edit])
    assert edited(EditScope.FULL, [edit]) != TEXT


def test_the_values_scope_allows_values_that_keep_the_keys() -> None:
    edits: list[FileEdit | ReferenceEdit] = [
        FileEdit(EditOperation.SET, ("layers",), EntryType.OTHER, [{"depth": 5}]),
        FileEdit(EditOperation.SET, ("sizes",), EntryType.LIST, [1, 2, 3]),
        FileEdit(EditOperation.SET, ("name",), EntryType.OTHER, [1, 2]),
        ReferenceEdit(ReferenceOperation.CHOOSE, "backbone", "large"),
    ]
    text: str = edited(EditScope.VALUES, edits)
    assert "depth: 5" in text
    assert "backbone: large" in text


def test_options_must_be_offered_by_the_group_the_file_names() -> None:
    options: Options = Options()
    editor: FileEditor = FileEditor(EditScope.FULL, options)
    with pytest.raises(FileEditError, match="small is not an option of model/backbone; it offers base, large"):
        editor.edited("model/vit.yaml", TEXT, REVISION, [ReferenceEdit(ReferenceOperation.CHOOSE, "backbone", "small")])
    with pytest.raises(FileEditError, match="offers none"):
        editor.edited("model/vit.yaml", TEXT, REVISION, [ReferenceEdit(ReferenceOperation.INCLUDE, "/neck", "fpn")])
    assert options.asked == ["model/backbone", "neck"]


def test_optional_references_may_name_options_that_do_not_exist() -> None:
    include: ReferenceEdit = ReferenceEdit(
        ReferenceOperation.INCLUDE, "neck", "fpn", key="optional neck", leading_comments=LeadingComments()
    )
    assert "optional neck: fpn" in edited(EditScope.FULL, [include])


@pytest.mark.parametrize(
    ("entry_type", "value"),
    [
        (EntryType.STRING, "${oc.env:SECRET}"),
        (EntryType.STRING, "prefix-${oc.env:SECRET}"),
        (EntryType.LIST, ["a", "${oc.env:SECRET}"]),
        (EntryType.OTHER, [{"depth": "${oc.env:SECRET}"}]),
    ],
)
def test_the_values_scope_refuses_new_interpolations(entry_type: EntryType, value: JsonValue) -> None:
    key: str = "layers" if entry_type is EntryType.OTHER else "name"
    edit: FileEdit = FileEdit(EditOperation.SET, (key,), entry_type, value)
    with pytest.raises(FileEditError, match="does not allow writing interpolations"):
        edited(EditScope.VALUES, [edit])
    assert "${oc.env:SECRET}" in edited(EditScope.FULL, [edit])


def test_the_values_scope_keeps_interpolations_the_file_already_holds() -> None:
    text: str = "name: ${oc.env:USER}\nsizes: [1, '${size}']\nratio: 0.5\n"
    edits: list[FileEdit | ReferenceEdit] = [
        FileEdit(EditOperation.SET, ("name",), EntryType.STRING, "${oc.env:USER}"),
        FileEdit(EditOperation.SET, ("sizes",), EntryType.LIST, [2, "${size}"]),
        FileEdit(EditOperation.SET, ("ratio",), EntryType.FLOAT, 0.7),
    ]
    saved: str = edited(EditScope.VALUES, edits, text)
    assert "sizes: [2, '${size}']" in saved
    assert "ratio: 0.7" in saved
    with pytest.raises(FileEditError, match="interpolations"):
        edited(EditScope.VALUES, [FileEdit(EditOperation.SET, ("ratio",), EntryType.STRING, "${oc.env:USER}")], text)

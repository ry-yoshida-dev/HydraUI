import pytest

from hydra_ui_server.editing import EditOperation, EditScope, EntryType, FileEdit, ReferenceEdit, ReferenceOperation

SET: FileEdit = FileEdit(EditOperation.SET, ("batch_size",), EntryType.INTEGER, 64)
ADD: FileEdit = FileEdit(EditOperation.ADD, ("note",), EntryType.STRING, "a")
REMOVE: FileEdit = FileEdit(EditOperation.REMOVE, ("note",))
CHOOSE: ReferenceEdit = ReferenceEdit(ReferenceOperation.CHOOSE, "model", "vit")
INCLUDE: ReferenceEdit = ReferenceEdit(ReferenceOperation.INCLUDE, "model", "vit")
EXCLUDE: ReferenceEdit = ReferenceEdit(ReferenceOperation.EXCLUDE, "model")


@pytest.mark.parametrize("edit", [SET, ADD, REMOVE, CHOOSE, INCLUDE, EXCLUDE])
def test_the_full_scope_permits_every_edit(edit: FileEdit | ReferenceEdit) -> None:
    assert EditScope.FULL.permits(edit)


@pytest.mark.parametrize(
    ("edit", "is_permitted"),
    [(SET, True), (CHOOSE, True), (ADD, False), (REMOVE, False), (INCLUDE, False), (EXCLUDE, False)],
)
def test_the_values_scope_permits_only_setting_values_and_choosing_options(
    edit: FileEdit | ReferenceEdit, is_permitted: bool
) -> None:
    assert EditScope.VALUES.permits(edit) is is_permitted

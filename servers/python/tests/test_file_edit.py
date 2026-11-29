import pytest

from hydra_ui_server import EditOperation, EntryType, FileEdit


@pytest.mark.parametrize("key", [(), ("",), ("a", "")])
def test_keys_must_be_non_empty_paths_of_non_empty_keys(key: tuple[str, ...]) -> None:
    with pytest.raises(ValueError, match="non-empty"):
        FileEdit(operation=EditOperation.REMOVE, key=key)


@pytest.mark.parametrize("operation", [EditOperation.SET, EditOperation.ADD])
@pytest.mark.parametrize("entry_type", [None, EntryType.OTHER])
def test_sets_and_adds_need_a_type_they_can_write(operation: EditOperation, entry_type: EntryType | None) -> None:
    with pytest.raises(ValueError, match="needs a type"):
        FileEdit(operation=operation, key=("a",), entry_type=entry_type)


def test_mappings_can_be_added_but_not_set() -> None:
    with pytest.raises(ValueError, match="can be added or removed"):
        FileEdit(operation=EditOperation.SET, key=("a",), entry_type=EntryType.MAPPING)
    assert FileEdit(operation=EditOperation.ADD, key=("a",), entry_type=EntryType.MAPPING).value is None


def test_removals_need_no_type() -> None:
    assert FileEdit(operation=EditOperation.REMOVE, key=("a", "b")).entry_type is None
    assert FileEdit(operation=EditOperation.REMOVE, key=("a",), entry_type=EntryType.OTHER).key == ("a",)

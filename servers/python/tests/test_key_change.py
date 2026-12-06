import pytest

from hydra_ui_server.editing import EditOperation, EntryType, FileEdit, LeadingComments


@pytest.mark.parametrize("key", [(), ("",), ("a", "")])
def test_keys_must_be_non_empty_paths_of_non_empty_keys(key: tuple[str, ...]) -> None:
    with pytest.raises(ValueError, match="non-empty"):
        FileEdit(operation=EditOperation.REMOVE, key=key)


@pytest.mark.parametrize("operation", [EditOperation.SET, EditOperation.ADD])
def test_sets_and_adds_need_a_type(operation: EditOperation) -> None:
    with pytest.raises(ValueError, match="needs a type"):
        FileEdit(operation=operation, key=("a",))
    assert FileEdit(operation=operation, key=("a",), entry_type=EntryType.OTHER, value=[{"b": 1}]).value == [{"b": 1}]


@pytest.mark.parametrize("operation", [EditOperation.SET, EditOperation.REMOVE])
def test_only_additions_take_a_sibling_and_a_comment(operation: EditOperation) -> None:
    with pytest.raises(ValueError, match="only for add"):
        FileEdit(operation=operation, key=("a",), entry_type=EntryType.INTEGER, value=1, before="b")
    with pytest.raises(ValueError, match="only for add"):
        FileEdit(operation=operation, key=("a",), entry_type=EntryType.INTEGER, value=1, comment="c")


@pytest.mark.parametrize(("before", "comment"), [("", None), (None, ""), (None, "two\nlines")])
def test_siblings_and_comments_must_be_non_empty_and_comments_one_line(before: str | None, comment: str | None) -> None:
    with pytest.raises(ValueError, match="non-empty"):
        FileEdit(EditOperation.ADD, ("a",), EntryType.INTEGER, 1, before=before, comment=comment)


def test_mappings_can_be_added_but_not_set() -> None:
    with pytest.raises(ValueError, match="can be added or removed"):
        FileEdit(operation=EditOperation.SET, key=("a",), entry_type=EntryType.MAPPING)
    assert FileEdit(operation=EditOperation.ADD, key=("a",), entry_type=EntryType.MAPPING).value is None


def test_removals_need_no_type() -> None:
    assert FileEdit(operation=EditOperation.REMOVE, key=("a", "b")).entry_type is None
    assert FileEdit(operation=EditOperation.REMOVE, key=("a",), entry_type=EntryType.OTHER).key == ("a",)


@pytest.mark.parametrize("line", ["no hash", "# two\nlines", ""])
def test_leading_comments_are_single_lines_starting_with_a_hash(line: str) -> None:
    with pytest.raises(ValueError, match="leading comments"):
        LeadingComments((line,))


def test_only_additions_take_leading_comments_and_the_spacing_is_bounded() -> None:
    with pytest.raises(ValueError, match="only for add"):
        FileEdit(EditOperation.REMOVE, ("a",), leading_comments=LeadingComments(("# a",)))
    with pytest.raises(ValueError, match="comment_spacing"):
        FileEdit(EditOperation.ADD, ("a",), EntryType.INTEGER, 1, comment="c", comment_spacing=0)
    with pytest.raises(ValueError, match="comment_spacing"):
        FileEdit(EditOperation.ADD, ("a",), EntryType.INTEGER, 1, comment="c", comment_spacing=201)
    assert (
        FileEdit(EditOperation.ADD, ("a",), EntryType.INTEGER, 1, comment="c", comment_spacing=200).comment_spacing
        == 200
    )


@pytest.mark.parametrize("line_break", ["\n", "\r", "\x85", "\u2028", "\u2029", "\x0b"])
def test_comments_hold_no_line_break_a_yaml_reader_would_split_at(line_break: str) -> None:
    with pytest.raises(ValueError, match="one non-empty line"):
        FileEdit(EditOperation.ADD, ("a",), EntryType.INTEGER, 1, comment=f"note{line_break}b: injected")
    with pytest.raises(ValueError, match="leading comments"):
        LeadingComments((f"# note{line_break}b: injected",))

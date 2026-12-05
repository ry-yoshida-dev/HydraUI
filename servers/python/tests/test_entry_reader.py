from hydra_ui_server.editing import EntryLayout, FileEntry, LeadingComments, MappingEntry, YamlContent

TEXT: str = "\n".join(
    [
        "# Detector config",
        "",
        "# Opening comment kept by the file",
        "defaults:",
        "  # Where frames come from",
        "  - source: file",
        "  - optional sink@output: overlay",
        "",
        "  # Not right above",
        "",
        "  - _self_",
        "# Scores",
        "thresholds:  # all thresholds",
        "  # lowest score kept",
        "  score: 0.25   # keep low",
        "    # deeper, not the key's",
        "  iou: 0.45",
        "note: |",
        "  # text, not a comment",
        "  key: inside the scalar",
        "boxes:",
        "  - x: 1",
        "    # inside a list item",
        "    y: 2",
        "inline: {a: 1}",
        "wrapped: [1,",
        "  2]  # after the value",
    ]
)


def entries_of(text: str) -> tuple[FileEntry, ...]:
    entries: tuple[FileEntry, ...] | None = YamlContent(text).entries()
    assert entries is not None
    return entries


def layout_at(entries: tuple[FileEntry, ...], *path: str) -> EntryLayout | None:
    first, *rest = path
    entry: FileEntry = next(candidate for candidate in entries if candidate.key == first)
    if not rest:
        return entry.layout
    assert isinstance(entry, MappingEntry)
    return layout_at(entry.entries, *rest)


def comments_at(entries: tuple[FileEntry, ...], *path: str) -> tuple[str, ...]:
    layout: EntryLayout | None = layout_at(entries, *path)
    assert layout is not None
    return layout.leading_comments.lines


def spacing_at(entries: tuple[FileEntry, ...], *path: str) -> int | None:
    layout: EntryLayout | None = layout_at(entries, *path)
    assert layout is not None
    return layout.comment_spacing


ENTRIES: tuple[FileEntry, ...] = entries_of(TEXT)


def test_comment_lines_right_above_each_key_are_read_never_the_ones_opening_the_file() -> None:
    assert comments_at(ENTRIES, "defaults") == ()
    assert comments_at(ENTRIES, "thresholds") == ("# Scores",)
    assert comments_at(ENTRIES, "thresholds", "score") == ("# lowest score kept",)
    assert comments_at(ENTRIES, "thresholds", "iou") == ()
    assert comments_at(ENTRIES, "note") == ()
    assert comments_at(ENTRIES, "boxes") == ()


def test_spaces_before_end_of_line_comments_are_read() -> None:
    assert spacing_at(ENTRIES, "thresholds") == 2
    assert spacing_at(ENTRIES, "thresholds", "score") == 3
    assert spacing_at(ENTRIES, "thresholds", "iou") is None
    # The comment ending a value written over several lines is not on the key's line.
    assert spacing_at(ENTRIES, "wrapped") is None


def test_comment_lines_above_each_entry_of_the_defaults_list_are_read_by_identity() -> None:
    defaults: EntryLayout | None = layout_at(ENTRIES, "defaults")
    assert defaults is not None
    assert defaults.item_leading_comments == {
        "source": LeadingComments(("# Where frames come from",)),
        "sink@output": LeadingComments(),
    }
    thresholds: EntryLayout | None = layout_at(ENTRIES, "thresholds")
    assert thresholds is not None
    assert thresholds.item_leading_comments == {}


def test_keys_of_an_inline_mapping_have_no_layout() -> None:
    assert layout_at(ENTRIES, "inline") is not None
    assert layout_at(ENTRIES, "inline", "a") is None


def test_comment_lines_above_a_defaults_entry_written_with_several_spaces_after_its_dash_are_read() -> None:
    layout: EntryLayout | None = layout_at(entries_of("defaults:\n  # the db\n  -   db: mysql\n"), "defaults")
    assert layout is not None
    assert layout.item_leading_comments == {"db": LeadingComments(("# the db",))}


def test_lines_ending_in_carriage_returns_are_read_alike() -> None:
    entries: tuple[FileEntry, ...] = entries_of("a: 1\r\n# about b\r\nb: 2  # two\r\n")
    assert comments_at(entries, "b") == ("# about b",)
    assert spacing_at(entries, "b") == 2

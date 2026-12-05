"""One edit of a YAML file."""

from __future__ import annotations

from dataclasses import dataclass

from ..content.json_value import JsonValue
from .entry_type import EntryType
from .leading_comments import LeadingComments
from .operation import EditOperation


@dataclass(frozen=True)
class FileEdit:
    """
    Change of one key of a YAML file.

    Attributes
    ----------
    operation : EditOperation
        Whether to set, add or remove the key.
    key : tuple[str, ...]
        Keys from the top of the file to the edited key.
    entry_type : EntryType | None
        Type to write the value as; required to set or add, ignored to remove.
        ``MAPPING`` adds an empty mapping; ``OTHER`` writes any JSON value as YAML.
    value : JsonValue
        Value to write; ignored for mappings and removals.
    before : str | None
        Sibling key an added key goes before, in the same mapping; ``None`` adds
        it at the end. Only for additions.
    comment : str | None
        Comment written at the end of an added key's line, without ``#``. Only for
        additions.
    comment_spacing : int
        Spaces between the value and the ``#`` of ``comment``.
    leading_comments : LeadingComments
        Comment lines written directly above an added key. Only for additions.

    Raises
    ------
    ValueError
        If the key is empty, a set or add lacks a type it can write, ``before``,
        ``comment`` or leading comments are given to an edit that does not add,
        ``before`` is empty, ``comment`` is empty or spans several lines, or
        ``comment_spacing`` is less than 1.
    """

    operation: EditOperation
    key: tuple[str, ...]
    entry_type: EntryType | None = None
    value: JsonValue = None
    before: str | None = None
    comment: str | None = None
    comment_spacing: int = 2
    leading_comments: LeadingComments = LeadingComments()

    def __post_init__(self) -> None:
        """Validate the key, the type, the sibling and the comments."""
        if not self.key or any(not part for part in self.key):
            raise ValueError(f"key must be a non-empty path of non-empty keys, given: {self.key!r}")
        is_placed: bool = self.before is not None or self.comment is not None or bool(self.leading_comments.lines)
        if self.operation is not EditOperation.ADD and is_placed:
            raise ValueError(f"before and comments are only for add edits, not {self.operation.value} edits")
        if self.comment_spacing < 1:
            raise ValueError(f"comment_spacing must be at least 1, given: {self.comment_spacing}")
        if self.before == "":
            raise ValueError("before must be a non-empty key")
        if self.comment is not None and (not self.comment.strip() or "\n" in self.comment or "\r" in self.comment):
            raise ValueError(f"comment must be one non-empty line, given: {self.comment!r}")
        if self.operation is EditOperation.REMOVE:
            return
        if self.entry_type is None:
            raise ValueError(f"A {self.operation.value} edit needs a type it can write, given: None")
        if self.operation is EditOperation.SET and self.entry_type is EntryType.MAPPING:
            raise ValueError("A mapping can be added or removed, not set")

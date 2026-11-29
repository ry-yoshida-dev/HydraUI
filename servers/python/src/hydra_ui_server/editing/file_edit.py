"""One edit of a YAML file."""

from __future__ import annotations

from dataclasses import dataclass

from ..json_value import JsonValue
from .edit_operation import EditOperation
from .entry_type import EntryType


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
        ``MAPPING`` adds an empty mapping.
    value : JsonValue
        Value to write; ignored for mappings and removals.

    Raises
    ------
    ValueError
        If the key is empty or a set or add lacks a type it can write.
    """

    operation: EditOperation
    key: tuple[str, ...]
    entry_type: EntryType | None = None
    value: JsonValue = None

    def __post_init__(self) -> None:
        """Validate the key and the type."""
        if not self.key or any(not part for part in self.key):
            raise ValueError(f"key must be a non-empty path of non-empty keys, given: {self.key!r}")
        if self.operation is EditOperation.REMOVE:
            return
        if self.entry_type is None or self.entry_type is EntryType.OTHER:
            raise ValueError(f"A {self.operation.value} edit needs a type it can write, given: {self.entry_type!r}")
        if self.operation is EditOperation.SET and self.entry_type is EntryType.MAPPING:
            raise ValueError("A mapping can be added or removed, not set")

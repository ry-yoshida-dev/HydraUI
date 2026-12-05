"""Key of a YAML file holding keys."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from .entry_layout import EntryLayout

if TYPE_CHECKING:
    from .file_entry import FileEntry


@dataclass(frozen=True)
class MappingEntry:
    """
    Key of a YAML file holding keys.

    Attributes
    ----------
    key : str
        Key as written.
    comment : str | None
        Comment at the end of the key's line, without ``#``; ``None`` if none.
    entries : tuple[FileEntry, ...]
        Keys inside, in the order written.
    layout : EntryLayout | None
        How the key is written; ``None`` for a key without lines of its own, as
        inside an inline mapping, or merged in with ``<<``.
    """

    key: str
    comment: str | None
    entries: tuple[FileEntry, ...]
    layout: EntryLayout | None

"""A config file as a ``file`` message presents it."""

from __future__ import annotations

from dataclasses import dataclass

from ..editing.file_entry import FileEntry
from ..editing.scope import EditScope


@dataclass(frozen=True)
class FileSnapshot:
    """
    A YAML file of the config directory as it now is, with what the browser needs to edit it, but its explanation.

    Attributes
    ----------
    path : str
        Path relative to the config directory.
    text : str
        Text of the file.
    revision : str
        Fingerprint of the text, to send back with edits.
    entries : tuple[FileEntry, ...] | None
        Keys of the file, or ``None`` if it cannot be edited key by key.
    edit_scope : EditScope
        Edits the server accepts of the file.
    """

    path: str
    text: str
    revision: str
    entries: tuple[FileEntry, ...] | None
    edit_scope: EditScope

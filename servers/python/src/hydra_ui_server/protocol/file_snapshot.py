"""A config file as a ``file`` message presents it."""

from __future__ import annotations

from dataclasses import dataclass

from ..editing.edit_scope import EditScope
from ..json_value import JsonValue


@dataclass(frozen=True)
class FileSnapshot:
    """
    A YAML file of the config directory as it now is, with what the browser needs to edit it.

    Attributes
    ----------
    path : str
        Path relative to the config directory.
    text : str
        Text of the file.
    revision : str
        Fingerprint of the text, to send back with edits.
    entries : list[JsonValue] | None
        Keys of the file, or ``None`` if it cannot be edited key by key.
    edit_scope : EditScope
        Edits the server accepts of the file.
    doc : str | None
        Markdown explaining the file, or ``None`` if it has none.
    """

    path: str
    text: str
    revision: str
    entries: list[JsonValue] | None
    edit_scope: EditScope
    doc: str | None

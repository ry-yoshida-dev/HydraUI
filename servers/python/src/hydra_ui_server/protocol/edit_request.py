"""Request to edit a config file."""

from __future__ import annotations

from dataclasses import dataclass

from ..editing.key_change import FileEdit
from ..editing.reference_change import ReferenceEdit


@dataclass(frozen=True)
class EditRequest:
    """
    Request to edit a YAML file of the config directory and save it.

    Attributes
    ----------
    request_id : int
        Identifier chosen by the client and echoed in the response.
    path : str
        Path relative to the config directory, as the document's ``files`` list it.
    revision : str
        Revision of the text the edits were made on, as the last ``file`` message gave it.
    edits : tuple[FileEdit | ReferenceEdit, ...]
        Edits of keys and of references of the defaults list, made in order.
    """

    request_id: int
    path: str
    revision: str
    edits: tuple[FileEdit | ReferenceEdit, ...]

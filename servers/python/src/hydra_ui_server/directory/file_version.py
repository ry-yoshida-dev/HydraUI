"""Version of a file whose content was loaded."""

from __future__ import annotations

from dataclasses import dataclass

from ..file_stamp import FileStamp


@dataclass(frozen=True)
class FileVersion:
    """
    Content loaded from a file, with the stamp the file had when it was loaded.

    Attributes
    ----------
    stamp : FileStamp
        Modification time and size of the file before it was loaded.
    content : object
        Content loaded.
    """

    stamp: FileStamp
    content: object

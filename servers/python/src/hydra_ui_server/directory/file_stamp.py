"""Modification time and size of a file, telling whether it changed."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class FileStamp:
    """
    Modification time and size a file had, compared to tell whether it changed since.

    Attributes
    ----------
    modified_ns : int
        Modification time of the file, in nanoseconds.
    size : int
        Size of the file, in bytes.
    """

    modified_ns: int
    size: int

    @classmethod
    def from_path(cls, path: Path) -> FileStamp | None:
        """
        Stamp of a file as it now is.

        Parameters
        ----------
        path : Path
            The file.

        Returns
        -------
        FileStamp | None
            Its stamp, or ``None`` if there is no file at ``path``.

        Raises
        ------
        OSError
            If the file exists but its status cannot be read.
        """
        try:
            status: os.stat_result = path.stat()
        except FileNotFoundError:
            # A file removed between listing and stating it is simply absent.
            return None
        return cls(modified_ns=status.st_mtime_ns, size=status.st_size)

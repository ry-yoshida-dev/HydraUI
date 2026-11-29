"""Version of a file whose content was loaded."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class FileVersion:
    """
    Content loaded from a file, with the status the file had when it was loaded.

    Attributes
    ----------
    modified_ns : int
        Modification time of the file, in nanoseconds.
    size : int
        Size of the file, in bytes.
    content : object
        Content loaded.
    """

    modified_ns: int
    size: int
    content: object

    def is_current(self, status: os.stat_result) -> bool:
        """
        Tell whether the file still is as it was loaded.

        Parameters
        ----------
        status : os.stat_result
            Status of the file now.

        Returns
        -------
        bool
            Whether the modification time and size are unchanged.
        """
        return status.st_mtime_ns == self.modified_ns and status.st_size == self.size

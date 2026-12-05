"""Value made from a file, with the stamp the file had."""

from __future__ import annotations

from dataclasses import dataclass

from .file_stamp import FileStamp


@dataclass(frozen=True)
class StampedValue[ValueT]:
    """
    Value made from a file, with the stamp the file had before it was read.

    Attributes
    ----------
    stamp : FileStamp
        Modification time and size of the file before it was read.
    value : ValueT
        Value made from it.
    """

    stamp: FileStamp
    value: ValueT

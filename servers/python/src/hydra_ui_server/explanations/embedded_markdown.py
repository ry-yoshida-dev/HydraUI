"""Markdown text with its images embedded."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path

from ..directory.file_stamp import FileStamp


@dataclass(frozen=True)
class EmbeddedMarkdown:
    """
    Markdown text with its images embedded, and the image files it was made from.

    Attributes
    ----------
    text : str
        The text, images replaced by ``data:`` URLs.
    images : Mapping[Path, FileStamp | None]
        Each image file the text refers to, with the stamp it had before it was
        read; ``None`` for one that did not exist.
    """

    text: str
    images: Mapping[Path, FileStamp | None]

    def is_current(self) -> bool:
        """
        Tell whether every image is still as it was embedded.

        Returns
        -------
        bool
            Whether no image file was added, removed or changed since.
        """
        return all(FileStamp.from_path(path) == stamp for path, stamp in self.images.items())

"""Markdown explanations of the config files."""

from __future__ import annotations

from pathlib import Path

from ..directory.file_stamp import FileStamp
from ..directory.files import DirectoryFiles
from ..directory.root import RootDirectory
from ..directory.stamp_cache import StampCache
from .embedded_markdown import EmbeddedMarkdown
from .image_embedder import ImageEmbedder

_MARKDOWN_EXTENSION: str = ".md"


class MarkdownDirectory:
    """
    Reads the Markdown file explaining each YAML file of the config directory.

    The explanation of ``detector/yolo.yaml`` is ``detector/yolo.md`` in this
    directory. Images it refers to by relative paths inside the directory are
    embedded, so the browser can show them without reaching the files.
    Files outside the directory, links leading out of it included, are never read.
    An explanation is read and its images embedded again only after the Markdown
    file or one of its images changes. Thread-safe.

    Parameters
    ----------
    root : Path
        The directory holding the Markdown files.

    Raises
    ------
    NotADirectoryError
        If ``root`` is not a directory.
    """

    def __init__(self, root: Path) -> None:
        self._root: RootDirectory = RootDirectory(root)
        self._embedder: ImageEmbedder = ImageEmbedder(self._root)
        self._explanations: StampCache[Path, EmbeddedMarkdown] = StampCache()

    def read_for(self, config_file: str) -> str | None:
        """
        Read the explanation of a config file.

        Parameters
        ----------
        config_file : str
            YAML file relative to the config directory, such as ``detector/yolo.yaml``.

        Returns
        -------
        str | None
            The Markdown with its images embedded, or ``None`` if the file has none.

        Raises
        ------
        ValueError
            If ``config_file`` is not a relative path to a YAML file.
        OSError
            If the explanation or one of its images exists but cannot be read.
        UnicodeDecodeError
            If the explanation is not UTF-8.
        """
        if not config_file.endswith(DirectoryFiles.EXTENSION) or Path(config_file).is_absolute():
            raise ValueError(f"config_file must be a relative path to a YAML file, given: {config_file}")
        relative: str = config_file.removesuffix(DirectoryFiles.EXTENSION) + _MARKDOWN_EXTENSION
        file: Path = (self._root.path / relative).resolve()
        if not self._root.holds(file) or not file.is_file():
            return None
        stamp: FileStamp | None = FileStamp.from_path(file)
        if stamp is None:
            return None
        explanation: EmbeddedMarkdown = self._explanations.value(
            file,
            stamp,
            lambda: self._embedder.embedded(file.read_text(encoding="utf-8"), file.parent),
            EmbeddedMarkdown.is_current,
        )
        return explanation.text

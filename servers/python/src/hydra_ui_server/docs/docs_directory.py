"""Markdown explanations of the config files."""

from __future__ import annotations

from pathlib import Path

from .image_embedder import ImageEmbedder

_CONFIG_EXTENSION: str = ".yaml"
_DOC_EXTENSION: str = ".md"


class DocsDirectory:
    """
    Reads the Markdown file explaining each YAML file of the config directory.

    The explanation of ``detector/yolo.yaml`` is ``detector/yolo.md`` in this
    directory. Images it refers to by relative paths inside the directory are
    embedded, so the browser can show them without reaching the files.
    Files outside the directory, links leading out of it included, are never read.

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
        if not root.is_dir():
            raise NotADirectoryError(f"root must be a directory, given: {root}")
        self._root: Path = root.resolve()
        self._embedder: ImageEmbedder = ImageEmbedder(self._root)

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
            If the explanation exists but cannot be read.
        UnicodeDecodeError
            If the explanation is not UTF-8.
        """
        if not config_file.endswith(_CONFIG_EXTENSION) or Path(config_file).is_absolute():
            raise ValueError(f"config_file must be a relative path to a YAML file, given: {config_file}")
        file: Path = (self._root / f"{config_file.removesuffix(_CONFIG_EXTENSION)}{_DOC_EXTENSION}").resolve()
        if not file.is_relative_to(self._root) or not file.is_file():
            return None
        return self._embedder.embedded(file.read_text(encoding="utf-8"), file.parent)

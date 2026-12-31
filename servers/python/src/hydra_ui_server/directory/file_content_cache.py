"""Contents of the config directory's files, loaded once per version of each file."""

from __future__ import annotations

from pathlib import Path

from omegaconf import OmegaConf

from ..content.raw_content_converter import RawContentConverter
from .file_stamp import FileStamp
from .files import DirectoryFiles
from .stamp_cache import StampCache


class FileContentCache:
    """
    Loads YAML files of a config directory with OmegaConf, reloading a file only after it changes.

    A file counts as changed when its modification time or size differs from the
    version last loaded. Thread-safe.

    Parameters
    ----------
    directory : DirectoryFiles
        Config directory the files belong to.
    """

    def __init__(self, directory: DirectoryFiles) -> None:
        self._directory: DirectoryFiles = directory
        self._contents: StampCache[str, object] = StampCache()

    def content(self, file: str) -> object:
        """
        Content of a file as written.

        Parameters
        ----------
        file : str
            Path relative to the config directory, such as ``detector/yolo.yaml``.

        Returns
        -------
        object
            Plain dicts and lists as :meth:`RawContentConverter.convert` gives them. Shared between
            calls, so it must not be modified.

        Raises
        ------
        OSError
            If the file cannot be read, or holds neither a mapping nor a list.
        yaml.YAMLError
            If the file is not YAML.
        """
        path: Path = self._directory.root / file
        stamp: FileStamp | None = FileStamp.from_path(path)
        if stamp is None:
            raise FileNotFoundError(f"No file of the config directory is at {file}")
        return self._contents.value(file, stamp, lambda: RawContentConverter.convert(OmegaConf.load(path)))

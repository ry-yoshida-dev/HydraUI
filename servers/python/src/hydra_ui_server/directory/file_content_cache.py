"""Contents of the config directory's files, loaded once per version of each file."""

from __future__ import annotations

import threading
from pathlib import Path

from omegaconf import OmegaConf

from ..file_stamp import FileStamp
from ..raw_content import raw_content_of
from .config_directory import ConfigDirectory
from .file_version import FileVersion


class FileContentCache:
    """
    Loads YAML files of a config directory with OmegaConf, reloading a file only after it changes.

    A file counts as changed when its modification time or size differs from the
    version last loaded. Thread-safe.

    Parameters
    ----------
    directory : ConfigDirectory
        Config directory the files belong to.
    """

    def __init__(self, directory: ConfigDirectory) -> None:
        self._directory: ConfigDirectory = directory
        self._versions: dict[str, FileVersion] = {}
        self._lock: threading.Lock = threading.Lock()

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
            Plain dicts and lists as :func:`raw_content_of` gives them. Shared between
            calls, so it must not be modified.

        Raises
        ------
        OSError
            If the file cannot be read, or holds neither a mapping nor a list.
        """
        path: Path = self._directory.root / file
        stamp: FileStamp | None = FileStamp.of(path)
        if stamp is None:
            raise FileNotFoundError(f"No file of the config directory is at {file}")
        with self._lock:
            cached: FileVersion | None = self._versions.get(file)
            if cached is not None and cached.stamp == stamp:
                return cached.content
        # The stamp is taken before loading, so a file changing in between is loaded again next time.
        content: object = raw_content_of(OmegaConf.load(path))
        version: FileVersion = FileVersion(stamp=stamp, content=content)
        with self._lock:
            self._versions[file] = version
        return content

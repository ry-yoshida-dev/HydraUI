"""Detection of YAML files changed on disk."""

from __future__ import annotations

from .file_stamp import FileStamp
from .files import DirectoryFiles


class FileChangeWatcher:
    """
    Remembers the modification time and size of every listed YAML file, to tell which were added, removed or changed.

    Parameters
    ----------
    directory : DirectoryFiles
        Directory whose files are watched.
    """

    def __init__(self, directory: DirectoryFiles) -> None:
        self._directory: DirectoryFiles = directory
        self._stamps: dict[str, FileStamp] = self._scan()

    def changes(self) -> tuple[str, ...]:
        """
        Files added, removed or changed since the last call, or since :meth:`note` for that file.

        Returns
        -------
        tuple[str, ...]
            Paths relative to the config directory, sorted.
        """
        stamps: dict[str, FileStamp] = self._scan()
        paths: set[str] = stamps.keys() | self._stamps.keys()
        changed: set[str] = {path for path in paths if stamps.get(path) != self._stamps.get(path)}
        self._stamps = stamps
        return tuple(sorted(changed))

    def reset(self) -> None:
        """Take every file as it now is without reporting changes, as when watching starts again after a pause."""
        self._stamps = self._scan()

    def note(self, path: str) -> None:
        """
        Take a file as it now is, so that a change this server made is not reported.

        Parameters
        ----------
        path : str
            Path relative to the config directory.
        """
        stamp: FileStamp | None = FileStamp.from_path(self._directory.root / path)
        if stamp is None:
            self._stamps.pop(path, None)
        else:
            self._stamps[path] = stamp

    def _scan(self) -> dict[str, FileStamp]:
        stamps: dict[str, FileStamp] = {}
        for path in self._directory.list_files():
            stamp: FileStamp | None = FileStamp.from_path(self._directory.root / path)
            if stamp is not None:
                stamps[path] = stamp
        return stamps

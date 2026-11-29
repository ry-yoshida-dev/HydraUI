"""Detection of YAML files changed on disk."""

from __future__ import annotations

import os

from .config_directory import ConfigDirectory


class FileChangeWatcher:
    """
    Remembers the modification time and size of every listed YAML file, to tell which were added, removed or changed.

    Parameters
    ----------
    directory : ConfigDirectory
        Directory whose files are watched.
    """

    def __init__(self, directory: ConfigDirectory) -> None:
        self._directory: ConfigDirectory = directory
        self._stamps: dict[str, tuple[int, int]] = self._scan()

    def changes(self) -> tuple[str, ...]:
        """
        Files added, removed or changed since the last call, or since :meth:`note` for that file.

        Returns
        -------
        tuple[str, ...]
            Paths relative to the config directory, sorted.
        """
        stamps: dict[str, tuple[int, int]] = self._scan()
        paths: set[str] = stamps.keys() | self._stamps.keys()
        changed: set[str] = {path for path in paths if stamps.get(path) != self._stamps.get(path)}
        self._stamps = stamps
        return tuple(sorted(changed))

    def note(self, path: str) -> None:
        """
        Take a file as it now is, so that a change this server made is not reported.

        Parameters
        ----------
        path : str
            Path relative to the config directory.
        """
        stamp: tuple[int, int] | None = self._stamp(path)
        if stamp is None:
            self._stamps.pop(path, None)
        else:
            self._stamps[path] = stamp

    def _scan(self) -> dict[str, tuple[int, int]]:
        stamps: dict[str, tuple[int, int]] = {}
        for path in self._directory.list_files():
            stamp: tuple[int, int] | None = self._stamp(path)
            if stamp is not None:
                stamps[path] = stamp
        return stamps

    def _stamp(self, path: str) -> tuple[int, int] | None:
        try:
            status: os.stat_result = (self._directory.root / path).stat()
        except FileNotFoundError:
            return None
        return status.st_mtime_ns, status.st_size

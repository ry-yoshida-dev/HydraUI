"""Files of a config directory."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path
from typing import ClassVar

from ..content.hydra_keys import HYDRA_NODE
from .concurrent_change_error import ConcurrentChangeError
from .file_listing import FileListing
from .root import RootDirectory


class DirectoryFiles:
    """
    Lists, reads and writes the YAML files of a config directory.

    Only files below the directory with the ``.yaml`` extension Hydra loads are
    listed, read or written, links leading out of it excluded, so a path sent by the
    browser cannot reach other files.
    The ``hydra`` directory, which configures Hydra itself, is left out.

    Parameters
    ----------
    root : Path
        The config directory.

    Raises
    ------
    NotADirectoryError
        If ``root`` is not a directory.
    """

    EXTENSION: ClassVar[str] = ".yaml"
    """Extension of the config files Hydra loads."""

    def __init__(self, root: Path) -> None:
        self._directory: RootDirectory = RootDirectory(root)
        self._root: Path = self._directory.path

    @property
    def root(self) -> Path:
        """The config directory, resolved."""
        return self._root

    def list_files(self) -> tuple[str, ...]:
        """
        List the YAML files.

        Returns
        -------
        tuple[str, ...]
            Paths relative to the directory with ``/`` separators, sorted.
        """
        return tuple(
            sorted(
                relative
                for file in self._root.rglob(f"*{self.EXTENSION}")
                if file.is_file()
                and self._directory.holds(file)
                and (relative := file.relative_to(self._root).as_posix()).split("/", 1)[0] != HYDRA_NODE
            )
        )

    def listing(self) -> FileListing:
        """
        List the YAML files, to look up many config paths at once.

        Returns
        -------
        FileListing
            The files :meth:`list_files` lists.
        """
        return FileListing(self.list_files(), self.EXTENSION)

    def read(self, path: str) -> str:
        """
        Read a YAML file as text.

        Parameters
        ----------
        path : str
            Path relative to the directory, as :meth:`list_files` gives it.

        Returns
        -------
        str
            The file's text.

        Raises
        ------
        FileNotFoundError
            If ``path`` is not one of the listed files.
        UnicodeDecodeError
            If the file is not UTF-8 text.
        """
        if not self._is_listed(path):
            raise FileNotFoundError(f"No YAML file of the config directory is at {path}")
        return (self._root / path).read_text(encoding="utf-8")

    def write(self, path: str, text: str, expected: str) -> None:
        """
        Replace the text of a YAML file, all at once so that a reader never sees it half written.

        The new text is written to a temporary file and flushed to disk first; the
        file is replaced only if it still holds ``expected`` right before, so a
        change another program made meanwhile is not overwritten. A change in the
        instant between that check and the replacement can still be lost; the file
        system offers no compare-and-replace.

        Parameters
        ----------
        path : str
            Path relative to the directory, as :meth:`list_files` gives it.
        text : str
            The new text.
        expected : str
            Text the file must still hold, the one the new text was made from.

        Raises
        ------
        FileNotFoundError
            If ``path`` is not one of the listed files.
        ConcurrentChangeError
            If the file no longer holds ``expected``.
        OSError
            If the file cannot be written.
        """
        if not self._is_listed(path):
            raise FileNotFoundError(f"No YAML file of the config directory is at {path}")
        target: Path = (self._root / path).resolve()
        descriptor, temporary = tempfile.mkstemp(dir=target.parent, prefix=f".{target.name}.", suffix=".tmp")
        try:
            with os.fdopen(descriptor, "w", encoding="utf-8", newline="") as file:
                file.write(text)
                file.flush()
                os.fsync(file.fileno())
            os.chmod(temporary, target.stat().st_mode)
            if target.read_bytes() != expected.encode("utf-8"):
                raise ConcurrentChangeError(f"{path} changed while the edit was being saved")
            os.replace(temporary, target)
        except BaseException:
            Path(temporary).unlink(missing_ok=True)
            raise

    def _is_listed(self, path: str) -> bool:
        # Checks one path the way list_files would list it, without listing every file: written exactly as listed,
        # below directories that are not links, since `**` does not follow them, and resolving inside the root.
        names: list[str] = path.split("/")
        if (
            not names[-1].endswith(self.EXTENSION)
            or names[0] == HYDRA_NODE
            or any(name in ("", ".", "..") for name in names)
        ):
            return False
        directory: Path = self._root
        for name in names[:-1]:
            entry: os.DirEntry[str] | None = self._entry(directory, name)
            if entry is None or not entry.is_dir(follow_symlinks=False):
                return False
            directory = directory / name
        file: os.DirEntry[str] | None = self._entry(directory, names[-1])
        return file is not None and file.is_file() and self._directory.holds(Path(file.path))

    @staticmethod
    def _entry(directory: Path, name: str) -> os.DirEntry[str] | None:
        # Matching names as the directory lists them keeps case-insensitive file systems from admitting other spellings.
        with os.scandir(directory) as entries:
            return next((entry for entry in entries if entry.name == name), None)

"""Files of a config directory."""

from __future__ import annotations

import os
import tempfile
from pathlib import Path

_HYDRA_DIRECTORY: str = "hydra"
_EXTENSION: str = ".yaml"


class ConfigDirectory:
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

    def __init__(self, root: Path) -> None:
        if not root.is_dir():
            raise NotADirectoryError(f"root must be a directory, given: {root}")
        self._root: Path = root.resolve()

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
                for file in self._root.rglob(f"*{_EXTENSION}")
                if file.is_file()
                and file.resolve().is_relative_to(self._root)
                and (relative := file.relative_to(self._root).as_posix()).split("/", 1)[0] != _HYDRA_DIRECTORY
            )
        )

    def file_of(self, config_path: str) -> str | None:
        """
        Find the YAML file of a config path.

        Parameters
        ----------
        config_path : str
            Config path without extension, such as ``detector/yolo``.

        Returns
        -------
        str | None
            The file relative to the directory, or ``None`` if the config is not
            one of the files :meth:`list_files` lists.
        """
        relative: str = f"{config_path}{_EXTENSION}"
        return relative if self._is_listed(relative) else None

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

    def write(self, path: str, text: str) -> None:
        """
        Replace the text of a YAML file, all at once so that a reader never sees it half written.

        Parameters
        ----------
        path : str
            Path relative to the directory, as :meth:`list_files` gives it.
        text : str
            The new text.

        Raises
        ------
        FileNotFoundError
            If ``path`` is not one of the listed files.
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
            if target.exists():
                os.chmod(temporary, target.stat().st_mode)
            os.replace(temporary, target)
        except BaseException:
            Path(temporary).unlink(missing_ok=True)
            raise

    def _is_listed(self, path: str) -> bool:
        # Checks one path the way list_files would list it, without listing every file: written exactly as listed,
        # below directories that are not links, since `**` does not follow them, and resolving inside the root.
        names: list[str] = path.split("/")
        if (
            not names[-1].endswith(_EXTENSION)
            or names[0] == _HYDRA_DIRECTORY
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
        return file is not None and file.is_file() and Path(file.path).resolve().is_relative_to(self._root)

    @staticmethod
    def _entry(directory: Path, name: str) -> os.DirEntry[str] | None:
        # Matching names as the directory lists them keeps case-insensitive file systems from admitting other spellings.
        with os.scandir(directory) as entries:
            return next((entry for entry in entries if entry.name == name), None)

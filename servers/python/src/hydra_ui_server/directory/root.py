"""A directory whose files the server reads, and nothing outside it."""

from __future__ import annotations

from pathlib import Path


class RootDirectory:
    """
    A directory whose files the server reads, resolved so that paths can be kept inside it.

    Parameters
    ----------
    path : Path
        The directory.

    Raises
    ------
    NotADirectoryError
        If ``path`` is not a directory.
    """

    def __init__(self, path: Path) -> None:
        if not path.is_dir():
            raise NotADirectoryError(f"root must be a directory, given: {path}")
        self._path: Path = path.resolve()

    @property
    def path(self) -> Path:
        """The directory, resolved."""
        return self._path

    def holds(self, file: Path) -> bool:
        """
        Tell whether a file is inside the directory once links are followed.

        Parameters
        ----------
        file : Path
            The file.

        Returns
        -------
        bool
            ``True`` if the file, resolved, is below the directory.
        """
        return file.resolve().is_relative_to(self._path)

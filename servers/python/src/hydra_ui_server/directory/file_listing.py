"""YAML files a config directory held when listed."""

from __future__ import annotations

from .config_file import ConfigFile


class FileListing:
    """
    YAML files of a config directory as listed at one moment, looked up by config path.

    Parameters
    ----------
    paths : tuple[str, ...]
        Paths relative to the directory with ``/`` separators, sorted.
    extension : str
        Extension of the files, which config paths leave out.
    """

    def __init__(self, paths: tuple[str, ...], extension: str) -> None:
        self._paths: tuple[str, ...] = paths
        self._extension: str = extension
        self._listed: frozenset[str] = frozenset(paths)

    @property
    def paths(self) -> tuple[str, ...]:
        """Paths relative to the directory with ``/`` separators, sorted."""
        return self._paths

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
            The file relative to the directory, or ``None`` if the config is not one of the listed files.
        """
        relative: str = f"{config_path}{self._extension}"
        return relative if relative in self._listed else None

    def files(self, loaded: set[str]) -> tuple[ConfigFile, ...]:
        """
        Every listed file, with whether it is loaded.

        Parameters
        ----------
        loaded : set[str]
            Files a composition loads.

        Returns
        -------
        tuple[ConfigFile, ...]
            The files, sorted by path.
        """
        return tuple(ConfigFile(path=path, is_in_use=path in loaded) for path in self._paths)

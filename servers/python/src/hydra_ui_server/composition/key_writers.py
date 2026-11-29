"""Which loaded config wrote each key of a composition."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass


@dataclass(frozen=True)
class KeyWriters:
    """
    Configs that wrote the keys of a composed config, as Hydra merged them.

    Attributes
    ----------
    leaves : Mapping[tuple[str, ...], str]
        Config path that last wrote each leaf key, such as a scalar or a whole list.
    sections : Mapping[tuple[str, ...], Mapping[str, None]]
        Config paths that wrote leaves under each mapping key, in merge order.
    """

    leaves: Mapping[tuple[str, ...], str]
    sections: Mapping[tuple[str, ...], Mapping[str, None]]

    def writer_of(self, key: tuple[str, ...]) -> str | None:
        """
        Find the config that wrote a value.

        Parameters
        ----------
        key : tuple[str, ...]
            Keys of the value; a key inside a list belongs to the list, which one config wrote whole.

        Returns
        -------
        str | None
            The config path, or ``None`` if no loaded file wrote the value.
        """
        for length in range(len(key), 0, -1):
            writer: str | None = self.leaves.get(key[:length])
            if writer is not None:
                return writer
        return None

    def writers_of(self, key: tuple[str, ...]) -> list[str]:
        """
        Find the configs that wrote a value or the leaves of a section.

        Parameters
        ----------
        key : tuple[str, ...]
            Keys of the value or section.

        Returns
        -------
        list[str]
            Config paths, in merge order; empty if no loaded file wrote anything there.
        """
        if key in self.sections:
            return list(self.sections[key])
        writer: str | None = self.writer_of(key)
        return [] if writer is None else [writer]

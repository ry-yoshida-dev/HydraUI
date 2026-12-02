"""Group and package a reference of a defaults list names."""

from __future__ import annotations

from dataclasses import dataclass

_KEYWORDS: frozenset[str] = frozenset({"override", "optional"})


@dataclass(frozen=True)
class ReferenceKey:
    """
    Group and package of a defaults list entry ``group@package: option``, without its keywords.

    ``override db@backup``, ``optional db@backup`` and ``db@backup`` all name the
    same reference, while ``db`` and ``db@backup`` are two, as Hydra keys them.

    Attributes
    ----------
    group : str
        Group path, such as ``db`` or ``hydra/launcher``.
    package : str | None
        Package the entry places the option at, or ``None`` if it names none.
    """

    group: str
    package: str | None

    @classmethod
    def of(cls, written: str) -> ReferenceKey:
        """
        Read the key of an entry as written.

        Parameters
        ----------
        written : str
            Key of the entry, such as ``override sink@output``.

        Returns
        -------
        ReferenceKey
            The group and package it names.
        """
        words: list[str] = written.split()
        while len(words) > 1 and words[0] in _KEYWORDS:
            words = words[1:]
        group, separator, package = " ".join(words).partition("@")
        return cls(group=group, package=package if separator else None)

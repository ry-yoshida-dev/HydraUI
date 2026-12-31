"""Group and package a reference of a defaults list names."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from typing import ClassVar, cast

from ruamel.yaml.comments import CommentedMap

from .reference_keyword import ReferenceKeyword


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

    _KEYWORDS: ClassVar[frozenset[str]] = frozenset(keyword.value for keyword in ReferenceKeyword)

    @classmethod
    def from_text(cls, written: str) -> ReferenceKey:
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
        words: list[str] = written.split()[len(cls.keywords_of(written)) :]
        group, separator, package = " ".join(words).partition("@")
        return cls(group=group, package=package if separator else None)

    @classmethod
    def from_entry(cls, item: object) -> ReferenceKey | None:
        """
        Read the key of an item of a parsed defaults list.

        Parameters
        ----------
        item : object
            The item as ruamel.yaml parsed it.

        Returns
        -------
        ReferenceKey | None
            The group and package of an entry ``group: option``, a mapping of one
            key; ``None`` for other items, such as ``_self_``.
        """
        if not isinstance(item, CommentedMap) or len(item) != 1:
            return None
        return cls.from_text(str(next(iter(cast(Iterable[object], item)))))

    @classmethod
    def keywords_of(cls, written: str) -> tuple[ReferenceKeyword, ...]:
        """
        Keywords an entry is written with.

        Parameters
        ----------
        written : str
            Key of the entry, such as ``optional sink@output``.

        Returns
        -------
        tuple[ReferenceKeyword, ...]
            The keywords before the group, in the order written.
        """
        words: list[str] = written.split()
        keywords: list[ReferenceKeyword] = []
        while len(words) > 1 and words[0] in cls._KEYWORDS:
            keywords.append(ReferenceKeyword(words[0]))
            words = words[1:]
        return tuple(keywords)

    @property
    def identity(self) -> str:
        """Key without its keywords, ``group`` or ``group@package``, by which edits name the reference."""
        return self.group if self.package is None else f"{self.group}@{self.package}"

    def group_from(self, file: str) -> str:
        """
        Group path from the top of the config directory the reference names in a file.

        Groups are relative to the directory of the file listing them unless
        written with a leading ``/``, as Hydra reads them.

        Parameters
        ----------
        file : str
            Path of the file relative to the config directory, such as ``detector/yolo.yaml``.

        Returns
        -------
        str
            The group path, such as ``detector/backbone``.
        """
        if self.group.startswith("/"):
            return self.group.lstrip("/")
        directory: str = file.rpartition("/")[0]
        return f"{directory}/{self.group}" if directory else self.group

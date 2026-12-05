"""Indentation a YAML file writes nested keys and list items with."""

from __future__ import annotations

import itertools
from dataclasses import dataclass


@dataclass(frozen=True)
class Indentation:
    """
    How far a YAML file indents what nests under a key.

    Attributes
    ----------
    mapping : int
        Spaces a nested key is indented by, relative to its parent key.
    sequence_offset : int
        Spaces the ``-`` of a list item is indented by, relative to the key holding the list.
    """

    mapping: int = 2
    sequence_offset: int = 2

    @classmethod
    def of(cls, text: str) -> Indentation:
        """
        Find the indentation a file already uses, the default where it shows none.

        Parameters
        ----------
        text : str
            Text of the file.

        Returns
        -------
        Indentation
            The first nested key's and the first list's indentation found.
        """
        lines: list[str] = [line for line in text.splitlines() if line.strip() and not line.lstrip().startswith("#")]
        mapping: int | None = None
        sequence_offset: int | None = None
        for parent, child in itertools.pairwise(lines):
            depth: int = cls.width_of(child) - cls.width_of(parent)
            if not parent.rstrip().endswith(":") or parent.lstrip().startswith("-") or depth < 0:
                continue
            if child.lstrip().startswith("-"):
                sequence_offset = depth if sequence_offset is None else sequence_offset
            elif depth > 0:
                mapping = depth if mapping is None else mapping
        default: Indentation = cls()
        return cls(
            mapping=default.mapping if mapping is None else mapping,
            sequence_offset=default.sequence_offset if sequence_offset is None else sequence_offset,
        )

    @staticmethod
    def width_of(line: str) -> int:
        """
        Count the spaces a line starts with.

        Parameters
        ----------
        line : str
            The line.

        Returns
        -------
        int
            Its indentation.
        """
        return len(line) - len(line.lstrip())

"""Typed view of the format ruamel.yaml keeps for a sequence."""

from __future__ import annotations

from typing import Protocol


class SequenceFormat(Protocol):
    """The calls of a ruamel.yaml sequence's format attribute that ``YamlContent`` uses."""

    def flow_style(self) -> bool | None:
        """
        Tell how the sequence was written.

        Returns
        -------
        bool | None
            ``True`` for an inline ``[a, b]`` sequence, ``False`` for one item per line,
            ``None`` if not decided yet.
        """
        ...

    def set_flow_style(self) -> None:
        """Write the sequence inline, as ``[a, b]``."""
        ...

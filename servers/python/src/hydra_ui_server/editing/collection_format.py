"""Typed view of the format ruamel.yaml keeps for a sequence or a mapping."""

from __future__ import annotations

from typing import Protocol


class CollectionFormat(Protocol):
    """The calls of the format attribute of a ruamel.yaml sequence or mapping that ``YamlContent`` uses."""

    def flow_style(self) -> bool | None:
        """
        Tell how the collection was written.

        Returns
        -------
        bool | None
            ``True`` for an inline ``[a, b]`` or ``{a: 1}`` collection, ``False`` for one item per line,
            ``None`` if not decided yet.
        """
        ...

    def set_flow_style(self) -> None:
        """Write the collection inline, as ``[a, b]`` or ``{a: 1}``."""
        ...

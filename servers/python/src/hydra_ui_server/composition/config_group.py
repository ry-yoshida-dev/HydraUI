"""Config group offered for selection."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConfigGroup:
    """
    Config group of the config directory and the option it composes with.

    Attributes
    ----------
    path : str
        Group path, such as ``model/backbone``.
    options : tuple[str, ...]
        Options found in the group directory, sorted.
    selected : str | None
        Option in the composed config; ``None`` when the group is not used.
    default_selected : str | None
        Option chosen by the defaults list alone.
    """

    path: str
    options: tuple[str, ...]
    selected: str | None
    default_selected: str | None

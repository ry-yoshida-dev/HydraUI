"""Config group of the composed config."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConfigGroup:
    """
    Config group of the config directory and the option the config composes with.

    Attributes
    ----------
    path : str
        Group path, such as ``model/backbone``, or ``group@package`` for a group
        the defaults list places under another package.
    options : tuple[str, ...]
        Options found in the group directory, sorted.
    selected : str | None
        Option in the composed config; ``None`` when the group is not used.
    """

    path: str
    options: tuple[str, ...]
    selected: str | None

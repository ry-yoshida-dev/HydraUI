"""Choices of config groups and values edited on top of the primary config."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field

from ..json_value import JsonValue


@dataclass(frozen=True)
class ConfigSelection:
    """
    Edits applied on top of the primary config, the way a command line would.

    Attributes
    ----------
    groups : Mapping[str, str | None]
        Option chosen for each config group path, such as ``model`` or
        ``model/backbone``; ``None`` removes the group. Groups left out keep the
        option of the defaults list.
    values : Mapping[str, JsonValue]
        Value set for each dotted config path, such as ``optimizer.lr``.
    """

    groups: Mapping[str, str | None] = field(default_factory=dict[str, str | None])
    values: Mapping[str, JsonValue] = field(default_factory=dict[str, JsonValue])

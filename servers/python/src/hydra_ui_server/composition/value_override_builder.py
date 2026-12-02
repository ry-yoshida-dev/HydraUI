"""Overrides of the values a selection edits."""

from __future__ import annotations

import math
from collections.abc import Mapping
from enum import Enum
from typing import cast

from omegaconf import DictConfig

from ..json_value import JsonValue
from ..raw_content import raw_content_of
from .composition_error import CompositionError
from .edit_overrides import EditOverrides
from .override_formatter import OverrideFormatter


class ValueOverrideBuilder:
    """
    Turns edited values into overrides of a config, normalized against the values it already holds.

    A value whose key the config lacks is dropped, a value equal to the one the config
    holds is left out, and a whole number set on a float key becomes a float, since
    JSON cannot tell 2.0 from 2.

    Parameters
    ----------
    formatter : OverrideFormatter
        Writer of the values in Hydra's override grammar.
    """

    def __init__(self, formatter: OverrideFormatter) -> None:
        self._formatter: OverrideFormatter = formatter

    def build(self, values: Mapping[str, JsonValue], baseline: DictConfig) -> EditOverrides[JsonValue]:
        """
        Build the overrides of edited values.

        Parameters
        ----------
        values : Mapping[str, JsonValue]
            Value set for each dotted config path.
        baseline : DictConfig
            Config the values are set on, composed with the group choices only.

        Returns
        -------
        EditOverrides[JsonValue]
            Overrides sorted by path, the values they set, and the paths missing from
            ``baseline``.

        Raises
        ------
        CompositionError
            If ``baseline`` is not a mapping.
        """
        content: object = raw_content_of(baseline)
        if not isinstance(content, dict):
            raise CompositionError("The primary config is not a mapping")
        overrides: list[str] = []
        effective: dict[str, JsonValue] = {}
        dropped: list[str] = []
        for path in sorted(values):
            is_found, default = self._lookup(cast(dict[object, object], content), path)
            value: JsonValue = self._conform(values[path], default)
            if not is_found:
                dropped.append(path)
            elif not self._is_same(value, default):
                overrides.append(f"{path}={self._formatter.format(value)}")
                effective[path] = value
        return EditOverrides(overrides=tuple(overrides), effective=effective, dropped=tuple(dropped))

    @staticmethod
    def _lookup(content: object, path: str) -> tuple[bool, object]:
        node: object = content
        for key in path.split("."):
            if not isinstance(node, dict):
                return False, None
            children: dict[str, object] = {str(name): child for name, child in cast(dict[object, object], node).items()}
            if key not in children:
                return False, None
            node = children[key]
        return True, node

    @staticmethod
    def _conform(value: JsonValue, default: object) -> JsonValue:
        if isinstance(default, float) and isinstance(value, int) and not isinstance(value, bool):
            return float(value)
        return value

    def _is_same(self, value: JsonValue, default: object) -> bool:
        match default:
            case Enum():
                return value == default.name
            case bool():
                return isinstance(value, bool) and value == default
            case int():
                return isinstance(value, int) and not isinstance(value, bool) and value == default
            case float():
                return isinstance(value, float) and (value == default or (math.isnan(value) and math.isnan(default)))
            case str():
                return isinstance(value, str) and value == default
            case None:
                return value is None
            case list():
                items: list[object] = cast(list[object], default)
                return (
                    isinstance(value, list)
                    and len(value) == len(items)
                    and all(self._is_same(item, expected) for item, expected in zip(value, items, strict=True))
                )
            case dict():
                entries: dict[str, object] = {
                    str(key): item for key, item in cast(dict[object, object], default).items()
                }
                return (
                    isinstance(value, dict)
                    and value.keys() == entries.keys()
                    and all(self._is_same(value[key], entries[key]) for key in entries)
                )
            case _:
                return False

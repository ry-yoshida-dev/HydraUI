"""Conversion of loaded config values into JSON values."""

from __future__ import annotations

import math
from enum import Enum
from typing import cast

from .json_value import JsonValue


class JsonConverter:
    """
    Turns values loaded from YAML or OmegaConf into JSON values the browser receives.

    JSON has no NaN or infinity, so non-finite floats travel as the strings JavaScript
    prints for them. Enum members that are not numbers or strings become their names,
    mapping keys become strings, and any other value, such as a date, becomes its text.
    """

    def convert(self, value: object) -> JsonValue:
        """
        Convert a value.

        Parameters
        ----------
        value : object
            Value as loaded, with nested dicts and lists.

        Returns
        -------
        JsonValue
            The value, ready for ``json.dumps`` with ``allow_nan=False``.
        """
        match value:
            case None | bool() | int() | str():
                return value
            case float():
                return self._convert_float(value)
            case Enum():
                return value.name
            case list():
                return [self.convert(item) for item in cast(list[object], value)]
            case dict():
                return {str(key): self.convert(item) for key, item in cast(dict[object, object], value).items()}
            case _:
                return str(value)

    @staticmethod
    def _convert_float(value: float) -> JsonValue:
        if math.isnan(value):
            return "NaN"
        if math.isinf(value):
            return "Infinity" if value > 0 else "-Infinity"
        return value

"""Kind of value a key of a YAML file holds."""

from __future__ import annotations

import math
from enum import Enum


class EntryType(Enum):
    """What a key of a YAML file holds, as the browser edits it."""

    MAPPING = "mapping"
    INTEGER = "integer"
    FLOAT = "float"
    """A number, finite or not; non-finite floats travel as ``"NaN"``, ``"Infinity"`` and ``"-Infinity"``."""
    BOOLEAN = "boolean"
    STRING = "string"
    NULL = "null"
    LIST = "list"
    """A list of scalars, edited item by item."""
    OTHER = "other"
    """Anything else, such as a defaults list or a list of mappings; written whole, as any JSON value."""

    @staticmethod
    def is_list_item(value: object) -> bool:
        """
        Tell whether a value can be an item of a ``LIST``.

        Parameters
        ----------
        value : object
            The value.

        Returns
        -------
        bool
            Whether it is null, a boolean, an integer, a string or a finite float.
        """
        return (
            value is None or isinstance(value, bool | int | str) or (isinstance(value, float) and math.isfinite(value))
        )

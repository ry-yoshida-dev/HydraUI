"""Formatting of values in Hydra's override grammar."""

from __future__ import annotations

import math
import re
from typing import ClassVar

from ..json_value import JsonValue


class OverrideFormatter:
    """
    Writes values as Hydra command line override values.

    Strings that read as plain words stay unquoted; every other string is single
    quoted so that it parses back to the same string. A string containing
    ``${...}`` stays an interpolation, as it would in a YAML file.
    """

    _PLAIN_STRING: ClassVar[re.Pattern[str]] = re.compile(r"[A-Za-z_][A-Za-z0-9_\-./]*")
    _RESERVED_WORDS: ClassVar[frozenset[str]] = frozenset({"true", "false", "null", "inf", "nan"})
    _BACKSLASHES_BEFORE_QUOTE: ClassVar[re.Pattern[str]] = re.compile(r"(\\*)('|\Z)")

    def format(self, value: JsonValue) -> str:
        """
        Format a value.

        Parameters
        ----------
        value : JsonValue
            Value to write.

        Returns
        -------
        str
            The value in Hydra's override grammar.
        """
        match value:
            case None:
                return "null"
            case bool():
                return "true" if value else "false"
            case int():
                return str(value)
            case float():
                return self._format_float(value)
            case str():
                return self._format_string(value)
            case list():
                return "[" + ",".join(self.format(item) for item in value) + "]"
            case dict():
                return (
                    "{"
                    + ",".join(f"{self._format_string(key)}:{self.format(item)}" for key, item in value.items())
                    + "}"
                )

    def group(self, path: str, option: str | None, is_in_use: bool) -> str:
        """
        Format the override choosing an option of a config group.

        Parameters
        ----------
        path : str
            Group path.
        option : str | None
            Option to choose; ``None`` removes the group.
        is_in_use : bool
            Whether the defaults list already contains the group.

        Returns
        -------
        str
            ``group=option``, ``+group=option`` or ``~group``.
        """
        if option is None:
            return f"~{path}"
        prefix: str = "" if is_in_use else "+"
        return f"{prefix}{path}={option}"

    @staticmethod
    def _format_float(value: float) -> str:
        if math.isnan(value):
            return "nan"
        if math.isinf(value):
            return "inf" if value > 0 else "-inf"
        return repr(value)

    def _format_string(self, value: str) -> str:
        if self._PLAIN_STRING.fullmatch(value) is not None and value.lower() not in self._RESERVED_WORDS:
            return value
        escaped: str = self._BACKSLASHES_BEFORE_QUOTE.sub(self._escape_quote, value)
        return f"'{escaped}'"

    @staticmethod
    def _escape_quote(match: re.Match[str]) -> str:
        backslashes: str = match.group(1)
        quote: str = "\\'" if match.group(2) == "'" else ""
        return backslashes * 2 + quote

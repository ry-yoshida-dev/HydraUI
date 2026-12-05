"""Key of a YAML file holding a value."""

from __future__ import annotations

from dataclasses import dataclass

from ..content.json_value import JsonValue
from .entry_layout import EntryLayout
from .entry_type import EntryType


@dataclass(frozen=True)
class ValueEntry:
    """
    Key of a YAML file holding a value, typed as Hydra reads it.

    Attributes
    ----------
    key : str
        Key as written.
    comment : str | None
        Comment at the end of the key's line, without ``#``; ``None`` if none.
    entry_type : EntryType
        Type of the value; never ``MAPPING``.
    value : JsonValue
        Value as written: interpolations and ``???`` stay strings, ``OTHER``
        values are plain JSON, and non-finite floats are ``"NaN"``,
        ``"Infinity"`` and ``"-Infinity"``.
    layout : EntryLayout | None
        How the key is written; ``None`` for a key without lines of its own, as
        inside an inline mapping, or merged in with ``<<``.
    """

    key: str
    comment: str | None
    entry_type: EntryType
    value: JsonValue
    layout: EntryLayout | None

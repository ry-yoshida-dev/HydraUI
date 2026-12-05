"""Keyword a reference of a defaults list may be written with."""

from enum import Enum


class ReferenceKeyword(Enum):
    """Keyword written before the group of a defaults list entry, such as ``override db: mysql``."""

    OVERRIDE = "override"
    """The entry replaces the option an earlier config chose for the group."""
    OPTIONAL = "optional"
    """The entry is skipped if the option does not exist."""

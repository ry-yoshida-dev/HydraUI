"""Kind of entry of a YAML file."""

from enum import Enum


class EntryKind(Enum):
    """Whether a key of a YAML file holds keys or a value."""

    MAPPING = "mapping"
    """A mapping of further keys."""
    VALUE = "value"
    """Any other value."""

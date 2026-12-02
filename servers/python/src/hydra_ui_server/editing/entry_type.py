"""Kind of entry of a YAML file."""

from enum import Enum


class EntryType(Enum):
    """What a key of a YAML file holds, as the browser edits it."""

    MAPPING = "mapping"
    INTEGER = "integer"
    FLOAT = "float"
    BOOLEAN = "boolean"
    STRING = "string"
    NULL = "null"
    LIST = "list"
    """A list of scalars, edited item by item."""
    OTHER = "other"
    """Anything else, such as a defaults list or a list of mappings; written whole, as any JSON value."""

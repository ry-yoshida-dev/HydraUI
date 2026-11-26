"""Kind of value a config field holds."""

from enum import Enum


class ValueType(Enum):
    """Kind of value of a config field, which decides the control editing it."""

    INTEGER = "integer"
    FLOAT = "float"
    BOOLEAN = "boolean"
    STRING = "string"
    ENUM = "enum"
    LIST = "list"
    ANY = "any"

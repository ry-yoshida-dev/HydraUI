"""Operation of a file edit."""

from enum import Enum


class EditOperation(Enum):
    """What an edit does to a key of a YAML file."""

    SET = "set"
    """Replace the value of an existing key."""
    ADD = "add"
    """Add a key at the end of its mapping."""
    REMOVE = "remove"
    """Remove a key and everything under it."""

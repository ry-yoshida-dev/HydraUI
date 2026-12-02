"""Operation of a reference edit."""

from enum import Enum


class ReferenceOperation(Enum):
    """What an edit does to a reference of a defaults list."""

    CHOOSE = "choose"
    """Choose another option for a reference."""
    INCLUDE = "include"
    """Add a reference before a given entry, else before ``_self_`` or at the end; start a list if the file has none."""
    EXCLUDE = "exclude"
    """Remove a reference."""

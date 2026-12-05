"""Kind of node of a document."""

from enum import Enum


class NodeKind(Enum):
    """Whether a node of the composed config holds keys or a value."""

    SECTION = "section"
    """A mapping, holding further nodes."""
    FIELD = "field"
    """Any other value."""

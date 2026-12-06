"""Type of message the server sends."""

from enum import Enum


class ResponseType(Enum):
    """The ``type`` of a server message."""

    COMPOSED = "composed"
    """The composed config."""
    FILE = "file"
    """A YAML file of the config directory as it now is."""
    CHANGED = "changed"
    """YAML files changed on disk."""
    COMPOSE_FAILED = "composeFailed"
    """The files did not compose when the client connected, in place of the composed config."""
    FAILED = "failed"
    """A request that could not be served, or a message the server could not read."""

"""Type of message a client sends."""

from enum import Enum


class RequestType(Enum):
    """The ``type`` of a client message, naming what it asks the server to do."""

    COMPOSE = "compose"
    """Compose the config from the files as they now are."""
    READ = "read"
    """Read a YAML file of the config directory."""
    EDIT = "edit"
    """Edit a YAML file of the config directory and save it."""

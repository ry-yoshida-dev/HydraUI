"""Type of message a client sends."""

from enum import Enum


class MessageType(Enum):
    """The ``type`` of a client message, naming what it asks the server to do."""

    COMPOSE = "compose"
    """Compose a selection."""
    APPLY = "apply"
    """Compose a selection and hand it to the application."""
    READ = "read"
    """Read a YAML file of the config directory."""
    EDIT = "edit"
    """Edit a YAML file of the config directory and save it."""

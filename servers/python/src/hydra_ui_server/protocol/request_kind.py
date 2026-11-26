"""Kind of request a client sends."""

from enum import Enum


class RequestKind(Enum):
    """What the client asks the server to do with a selection."""

    COMPOSE = "compose"
    APPLY = "apply"

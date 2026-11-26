"""Error raised on malformed messages."""


class ProtocolError(Exception):
    """Raised when a message does not follow ``spec/config-protocol.md``."""

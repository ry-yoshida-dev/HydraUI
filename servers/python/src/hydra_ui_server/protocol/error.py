"""Error raised on malformed messages."""


class ProtocolError(Exception):
    """
    Raised when a message does not follow ``spec/config-protocol.md``.

    Parameters
    ----------
    message : str
        What is wrong with the message.
    request_id : int | None
        Identifier of the request, if the message names a valid one, so that the
        failure can answer it.
    """

    def __init__(self, message: str, request_id: int | None = None) -> None:
        super().__init__(message)
        self.request_id: int | None = request_id

"""Secret a client must present to connect."""

from __future__ import annotations

import hmac
import secrets
from urllib.parse import parse_qs, quote, urlsplit


class AccessToken:
    """
    Secret a client passes as the ``token`` query parameter of the WebSocket URL.

    Any page in the browser may open a WebSocket to this machine, and the server
    edits files, so only pages that were handed the token may connect.

    Parameters
    ----------
    value : str | None
        The secret; ``None`` generates a random one.

    Raises
    ------
    ValueError
        If ``value`` is empty.
    """

    QUERY_PARAMETER: str = "token"
    """Name of the query parameter carrying the token."""

    def __init__(self, value: str | None = None) -> None:
        if value is not None and value == "":
            raise ValueError("The access token must not be empty")
        self._is_generated: bool = value is None
        self._value: str = secrets.token_urlsafe(24) if value is None else value

    @property
    def value(self) -> str:
        """The secret."""
        return self._value

    @property
    def is_generated(self) -> bool:
        """Whether the secret was generated here, so that only this process knows it until it is shown."""
        return self._is_generated

    def query(self) -> str:
        """
        Query string carrying the token, as a client URL passes it.

        Returns
        -------
        str
            ``token=`` and the secret percent-encoded, so that :meth:`admits` reads
            back exactly the secret whatever characters it holds.
        """
        return f"{self.QUERY_PARAMETER}={quote(self._value, safe='')}"

    def admits(self, request_path: str) -> bool:
        """
        Whether a request path carries this token.

        Parameters
        ----------
        request_path : str
            Path and query of the WebSocket handshake request.

        Returns
        -------
        bool
            True if the ``token`` parameter equals the secret.
        """
        presented: list[str] = parse_qs(urlsplit(request_path).query).get(self.QUERY_PARAMETER, [])
        return len(presented) == 1 and hmac.compare_digest(presented[0].encode(), self._value.encode())

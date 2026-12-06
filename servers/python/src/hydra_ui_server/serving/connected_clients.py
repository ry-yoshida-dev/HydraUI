"""Clients connected to the config server."""

from __future__ import annotations

from websockets.asyncio.server import ServerConnection, broadcast


class ConnectedClients:
    """Connections of the clients connected to the server, to send them all a message."""

    def __init__(self) -> None:
        self._connections: set[ServerConnection] = set()

    @property
    def is_empty(self) -> bool:
        """Whether no client is connected."""
        return not self._connections

    def add(self, connection: ServerConnection) -> None:
        """
        Count a client as connected.

        Parameters
        ----------
        connection : ServerConnection
            Its connection.
        """
        self._connections.add(connection)

    def discard(self, connection: ServerConnection) -> None:
        """
        Count a client as gone.

        Parameters
        ----------
        connection : ServerConnection
            Its connection.
        """
        self._connections.discard(connection)

    def broadcast(self, message: str, excluded: ServerConnection | None = None) -> None:
        """
        Send a message to every connected client, without waiting for them to receive it.

        Parameters
        ----------
        message : str
            The message.
        excluded : ServerConnection | None
            Client not to send it to, such as the one whose request it reports.
        """
        broadcast(self._connections - {excluded} if excluded is not None else self._connections, message)

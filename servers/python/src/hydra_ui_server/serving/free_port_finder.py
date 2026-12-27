"""Port free on every address a host name stands for."""

from __future__ import annotations

import errno
import socket
from typing import ClassVar

from .listen_endpoint import ListenEndpoint


class FreePortFinder:
    """
    Finds a port free on every address of a host, as for a server asked to listen on any port.

    A name such as ``localhost`` stands for an IPv4 and an IPv6 address; letting the
    system pick a port for each would give them different ports, so a client using
    the name could reach the other port. The port is picked on the first address
    and taken on the others too; it is released again for the server to listen on,
    so another program could take it in between, though one picked this way rarely is.
    """

    _ATTEMPTS: ClassVar[int] = 20
    """Ports tried before giving up, each picked on the first address and taken on the rest."""

    @classmethod
    def on(cls, host: str) -> int:
        """
        Find a port free on every address of a host.

        Parameters
        ----------
        host : str
            Host name or address; the empty string stands for every interface.

        Returns
        -------
        int
            The port.

        Raises
        ------
        OSError
            If the host cannot be resolved or no port free on every address is found.
        """
        endpoints: list[ListenEndpoint] = []
        for family, _, _, _, address in socket.getaddrinfo(
            host or None, 0, type=socket.SOCK_STREAM, flags=socket.AI_PASSIVE
        ):
            endpoint: ListenEndpoint = ListenEndpoint(
                family=family,
                address=str(address[0]),
                scope_id=int(address[3]) if len(address) == 4 else 0,
            )
            if endpoint not in endpoints:
                endpoints.append(endpoint)
        for _ in range(cls._ATTEMPTS):
            port: int | None = cls._taken_port(endpoints)
            if port is not None:
                return port
        raise OSError(errno.EADDRINUSE, f"No port is free on every address of {host!r}")

    @staticmethod
    def _taken_port(endpoints: list[ListenEndpoint]) -> int | None:
        sockets: list[socket.socket] = []
        port: int = 0
        try:
            for endpoint in endpoints:
                bound: socket.socket = socket.socket(endpoint.family, socket.SOCK_STREAM)
                sockets.append(bound)
                if endpoint.family == socket.AF_INET6:
                    # As the event loop binds them, so that the IPv4 address is checked on its own.
                    bound.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 1)
                    bound.bind((endpoint.address, port, 0, endpoint.scope_id))
                else:
                    bound.bind((endpoint.address, port))
                port = int(bound.getsockname()[1])
        except OSError as error:
            # Binding is the only test of whether a port is free.
            if error.errno != errno.EADDRINUSE:
                raise
            return None
        finally:
            for bound in sockets:
                bound.close()
        return port

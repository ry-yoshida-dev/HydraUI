"""Address a server listens on, as a host name resolves to it."""

from __future__ import annotations

import socket
from dataclasses import dataclass


@dataclass(frozen=True)
class ListenEndpoint:
    """
    One address a host name resolves to, to bind a listening socket to.

    Attributes
    ----------
    family : socket.AddressFamily
        IPv4 or IPv6.
    address : str
        The address, such as ``127.0.0.1`` or ``::1``.
    scope_id : int
        Interface of an IPv6 link-local address; 0 otherwise.
    """

    family: socket.AddressFamily
    address: str
    scope_id: int

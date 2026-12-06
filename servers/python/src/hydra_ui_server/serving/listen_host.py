"""Interface the config server listens on."""

from __future__ import annotations

from dataclasses import dataclass
from typing import ClassVar


@dataclass(frozen=True)
class ListenHost:
    """
    Interface the server listens on, and the host clients on this machine reach it at.

    Attributes
    ----------
    name : str
        Host name or address given to the server, such as ``localhost``, ``::1``,
        or ``0.0.0.0``, ``::`` or the empty string for every interface.
    """

    name: str

    EVERY_INTERFACE: ClassVar[frozenset[str]] = frozenset({"", "0.0.0.0", "::"})
    """Names that make a server listen on every interface, IPv4 or IPv6."""

    LOCAL_NAME: ClassVar[str] = "localhost"
    """Host a server listening on every interface is reached at from this machine."""

    @property
    def is_every_interface(self) -> bool:
        """Whether the server listens on every interface rather than on one address or name."""
        return self.name in self.EVERY_INTERFACE

    @property
    def authority(self) -> str:
        """Host part of a URL reaching the server from this machine, IPv6 addresses in brackets."""
        host: str = self.LOCAL_NAME if self.is_every_interface else self.name
        return f"[{host}]" if ":" in host else host

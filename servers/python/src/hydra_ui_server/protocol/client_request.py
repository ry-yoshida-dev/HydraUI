"""Request decoded from a client message."""

from __future__ import annotations

from dataclasses import dataclass

from ..composition.config_selection import ConfigSelection
from .request_kind import RequestKind


@dataclass(frozen=True)
class ClientRequest:
    """
    Request to compose or apply a selection.

    Attributes
    ----------
    request_id : int
        Identifier chosen by the client and echoed in the response.
    kind : RequestKind
        Whether to only compose the selection or also apply it.
    selection : ConfigSelection
        Edits to compose.
    """

    request_id: int
    kind: RequestKind
    selection: ConfigSelection

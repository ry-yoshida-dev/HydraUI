"""Decoded request to compose a selection."""

from __future__ import annotations

from dataclasses import dataclass

from ..composition.config_selection import ConfigSelection


@dataclass(frozen=True)
class ComposeRequest:
    """
    Request to compose a selection.

    Attributes
    ----------
    request_id : int
        Identifier chosen by the client and echoed in the response.
    selection : ConfigSelection
        Edits to compose.
    """

    request_id: int
    selection: ConfigSelection

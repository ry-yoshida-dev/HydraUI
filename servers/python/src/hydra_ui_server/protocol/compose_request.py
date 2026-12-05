"""Decoded request to compose the config."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ComposeRequest:
    """
    Request to compose the config again from the files as they now are.

    Attributes
    ----------
    request_id : int
        Identifier chosen by the client and echoed in the response.
    """

    request_id: int

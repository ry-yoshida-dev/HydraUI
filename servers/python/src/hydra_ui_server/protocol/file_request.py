"""Request for the text of a config file."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class FileRequest:
    """
    Request to read a YAML file of the config directory.

    Attributes
    ----------
    request_id : int
        Identifier chosen by the client and echoed in the response.
    path : str
        Path relative to the config directory, as the document's ``files`` list it.
    """

    request_id: int
    path: str

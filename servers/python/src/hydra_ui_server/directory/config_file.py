"""YAML file of the config directory."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConfigFile:
    """
    YAML file of the config directory and whether a composition loads it.

    Attributes
    ----------
    path : str
        Path relative to the config directory with ``/`` separators, such as
        ``detector/yolo.yaml``.
    is_in_use : bool
        Whether the composition loads the file.
    """

    path: str
    is_in_use: bool

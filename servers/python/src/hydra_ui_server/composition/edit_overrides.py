"""Edits of a selection turned into overrides."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass


@dataclass(frozen=True)
class EditOverrides[EditT]:
    """
    Overrides reproducing the edits of a selection that still apply.

    Attributes
    ----------
    overrides : tuple[str, ...]
        Command line overrides, in Hydra's grammar and the order they apply.
    effective : Mapping[str, EditT]
        Edits that took effect, by path; edits matching what the config already holds are
        left out.
    dropped : tuple[str, ...]
        Paths of edits dropped because they no longer apply.
    """

    overrides: tuple[str, ...]
    effective: Mapping[str, EditT]
    dropped: tuple[str, ...]

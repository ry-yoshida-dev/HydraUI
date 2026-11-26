"""Config the application runs with."""

from __future__ import annotations

from dataclasses import dataclass

from omegaconf import DictConfig

from .composition.config_selection import ConfigSelection


@dataclass(frozen=True)
class AppliedConfig:
    """
    Config applied from the browser.

    Attributes
    ----------
    config : DictConfig
        Composed config, as ``@hydra.main`` would pass it.
    overrides : tuple[str, ...]
        Command line overrides reproducing ``config``.
    selection : ConfigSelection
        Edits that produced ``config``.
    """

    config: DictConfig
    overrides: tuple[str, ...]
    selection: ConfigSelection

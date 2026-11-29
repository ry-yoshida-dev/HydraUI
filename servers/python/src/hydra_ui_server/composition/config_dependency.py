"""Value one loaded config takes from another."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConfigDependency:
    """
    Interpolation in one loaded config that reads a value another loaded config wrote.

    Attributes
    ----------
    config_path : str
        Config holding the interpolation, such as ``tracker/bytetrack``.
    target_config_path : str
        Config that wrote the value read, such as ``detector/yolo``.
    key : str
        Dotted path of the interpolated value in the composed config, such as
        ``tracker.high_threshold``.
    target_key : str
        Dotted path the interpolation reads, such as ``detector.thresholds.score``.
    """

    config_path: str
    target_config_path: str
    key: str
    target_key: str

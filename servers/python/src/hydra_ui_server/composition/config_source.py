"""Config loaded into a composition."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ConfigSource:
    """
    Config the composition loads, with the configs its defaults list loads in turn.

    Attributes
    ----------
    config_path : str
        Path of the config without extension, such as ``detector/backbone/cspdarknet``.
    file : str | None
        Path of its YAML file relative to the config directory; ``None`` for a
        config found elsewhere, such as a structured config in the config store.
    group : str | None
        Group the config is an option of, such as ``detector/backbone``;
        ``None`` for a config at the top of the config directory.
    package : str
        Dotted config path its content is merged at; empty for the root.
    children : tuple[ConfigSource, ...]
        Configs its defaults list loads, in the order Hydra lists them.
    """

    config_path: str
    file: str | None
    group: str | None
    package: str
    children: tuple[ConfigSource, ...]

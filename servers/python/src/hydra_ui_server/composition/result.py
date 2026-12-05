"""Result of composing the primary config."""

from __future__ import annotations

from dataclasses import dataclass

from omegaconf import DictConfig

from ..directory.config_file import ConfigFile
from .config_dependency import ConfigDependency
from .config_group import ConfigGroup
from .config_source import ConfigSource
from .key_writers import KeyWriters


@dataclass(frozen=True)
class CompositionResult:
    """
    Config composed from the files of the config directory, with what is needed to present and edit it.

    Attributes
    ----------
    config : DictConfig
        Composed config without the ``hydra`` node.
    groups : tuple[ConfigGroup, ...]
        Every top-level group and the nested groups in use.
    sources : ConfigSource
        The primary config, with the configs loaded through defaults lists
        nested under the config that lists them.
    files : tuple[ConfigFile, ...]
        Every YAML file of the config directory, sorted by path.
    dependencies : tuple[ConfigDependency, ...]
        Interpolations through which one loaded config reads a value another
        loaded config wrote.
    writers : KeyWriters
        The loaded config that wrote each key, as Hydra merged them.
    """

    config: DictConfig
    groups: tuple[ConfigGroup, ...]
    sources: ConfigSource
    files: tuple[ConfigFile, ...]
    dependencies: tuple[ConfigDependency, ...]
    writers: KeyWriters

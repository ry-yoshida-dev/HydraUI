"""Result of composing a selection."""

from __future__ import annotations

from dataclasses import dataclass

from omegaconf import DictConfig

from ..directory.config_file import ConfigFile
from .config_dependency import ConfigDependency
from .config_group import ConfigGroup
from .config_selection import ConfigSelection
from .config_source import ConfigSource


@dataclass(frozen=True)
class Composition:
    """
    Config composed from a selection, with what is needed to present and edit it.

    Attributes
    ----------
    config : DictConfig
        Composed config without the ``hydra`` node.
    groups : tuple[ConfigGroup, ...]
        Groups offered for selection: every top-level group and the nested
        groups in use.
    overrides : tuple[str, ...]
        Command line overrides reproducing the config, in Hydra's grammar.
    selection : ConfigSelection
        Edits that took effect; edits matching the defaults or no longer
        applicable are left out.
    dropped_groups : tuple[str, ...]
        Group paths whose edits were dropped because the group is not in use.
    dropped_values : tuple[str, ...]
        Value paths whose edits were dropped because the key does not exist.
    sources : ConfigSource
        The primary config, with the configs loaded through defaults lists
        nested under the config that lists them.
    files : tuple[ConfigFile, ...]
        Every YAML file of the config directory, sorted by path.
    dependencies : tuple[ConfigDependency, ...]
        Interpolations through which one loaded config reads a value another
        loaded config wrote.
    """

    config: DictConfig
    groups: tuple[ConfigGroup, ...]
    overrides: tuple[str, ...]
    selection: ConfigSelection
    dropped_groups: tuple[str, ...]
    dropped_values: tuple[str, ...]
    sources: ConfigSource
    files: tuple[ConfigFile, ...]
    dependencies: tuple[ConfigDependency, ...]

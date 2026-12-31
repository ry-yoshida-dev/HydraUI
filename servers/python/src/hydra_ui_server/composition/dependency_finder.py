"""Finding which loaded configs read values from which."""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass, field
from typing import cast

from hydra.core.default_element import ResultDefault
from omegaconf import DictConfig

from ..content.hydra_keys import DEFAULTS_KEY
from ..content.raw_content_converter import RawContentConverter
from ..directory.file_content_cache import FileContentCache
from ..directory.file_listing import FileListing
from .config_dependency import ConfigDependency
from .interpolation_target_finder import InterpolationTargetFinder
from .key_writers import KeyWriters


@dataclass(frozen=True)
class DependencyFinder:
    """
    Finds which loaded config wrote each key, and which interpolations read keys another wrote.

    Which config wrote a value is decided as Hydra merges them: each loaded file is
    placed at its package in defaults list order, and the last file setting a key
    wrote it. Configs that are not files, such as structured configs, write
    nothing. Interpolations reading a value from the config that holds them are
    left out.

    Attributes
    ----------
    contents : FileContentCache
        Contents of the directory's files, so unchanged files are not loaded again.
    target_finder : InterpolationTargetFinder
        Finds the keys each interpolation reads.
    """

    contents: FileContentCache
    target_finder: InterpolationTargetFinder = field(default_factory=InterpolationTargetFinder, init=False)

    def writers(self, loaded: Sequence[ResultDefault], listing: FileListing) -> KeyWriters:
        """
        Find which loaded config wrote each key, as Hydra merges them.

        Parameters
        ----------
        loaded : Sequence[ResultDefault]
            Configs loaded, in the order Hydra merges them.
        listing : FileListing
            Files of the config directory the loaded configs come from.

        Returns
        -------
        KeyWriters
            The last file setting each key at its package; configs that are not files write nothing.

        Raises
        ------
        OSError
            If a loaded file cannot be read.
        yaml.YAMLError
            If a loaded file is not YAML.
        """
        leaves: dict[tuple[str, ...], str] = {}
        for default in loaded:
            config_path: str = default.config_path or ""
            file: str | None = listing.file_of(config_path)
            if file is None:
                continue
            content: object = self.contents.content(file)
            if isinstance(content, dict):
                content = {
                    key: value for key, value in cast(dict[object, object], content).items() if key != DEFAULTS_KEY
                }
            package: tuple[str, ...] = tuple(default.package.split(".")) if default.package else ()
            for key in self._leaves(content, package):
                leaves[key] = config_path
        sections: dict[tuple[str, ...], dict[str, None]] = {}
        for key, config_path in leaves.items():
            for length in range(1, len(key)):
                sections.setdefault(key[:length], {})[config_path] = None
        return KeyWriters(leaves=leaves, sections=sections)

    def find(self, config: DictConfig, writers: KeyWriters) -> tuple[ConfigDependency, ...]:
        """
        Find the dependencies between the configs of a composition.

        Parameters
        ----------
        config : DictConfig
            Composed config, without the ``hydra`` node.
        writers : KeyWriters
            Which loaded config wrote each key, from :meth:`writers`.

        Returns
        -------
        tuple[ConfigDependency, ...]
            Each config's dependencies once per interpolated key and key read, in
            the order of the composed config.
        """
        dependencies: dict[ConfigDependency, None] = {}
        for key, text in self._interpolations(RawContentConverter.convert(config), ()):
            config_path: str | None = writers.writer_of(key)
            if config_path is None:
                continue
            for target in self.target_finder.find_targets(text, key):
                for target_config_path in writers.writers_of(target):
                    if target_config_path != config_path:
                        dependency: ConfigDependency = ConfigDependency(
                            config_path=config_path,
                            target_config_path=target_config_path,
                            key=".".join(key),
                            target_key=".".join(target),
                        )
                        dependencies[dependency] = None
        return tuple(dependencies)

    def _leaves(self, content: object, prefix: tuple[str, ...]) -> list[tuple[str, ...]]:
        # Lists are leaves: merging replaces them whole.
        if isinstance(content, dict) and content:
            leaves: list[tuple[str, ...]] = []
            for key, value in cast(dict[object, object], content).items():
                leaves.extend(self._leaves(value, (*prefix, str(key))))
            return leaves
        return [prefix] if prefix else []

    def _interpolations(self, content: object, prefix: tuple[str, ...]) -> list[tuple[tuple[str, ...], str]]:
        match content:
            case dict():
                found: list[tuple[tuple[str, ...], str]] = []
                for key, value in cast(dict[object, object], content).items():
                    found.extend(self._interpolations(value, (*prefix, str(key))))
                return found
            case list():
                return [
                    found
                    for index, item in enumerate(cast(list[object], content))
                    for found in self._interpolations(item, (*prefix, str(index)))
                ]
            case str() if "${" in content:
                return [(prefix, content)]
            case _:
                return []

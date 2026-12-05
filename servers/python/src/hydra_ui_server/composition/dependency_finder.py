"""Finding which loaded configs read values from which."""

from __future__ import annotations

import re
from collections.abc import Sequence
from typing import cast

from hydra.core.default_element import ResultDefault
from omegaconf import DictConfig

from ..content.hydra_keys import DEFAULTS_KEY
from ..content.raw_content import RawContent
from ..directory.file_content_cache import FileContentCache
from ..directory.file_listing import FileListing
from .config_dependency import ConfigDependency
from .key_writers import KeyWriters

# A node interpolation such as `${detector.input_size}` or `${..score}`; resolver calls contain `:` and are skipped,
# though node interpolations nested in their arguments still match.
_NODE_INTERPOLATION: re.Pattern[str] = re.compile(r"(?<!\\)\$\{\s*([^${}:\s]+?)\s*\}")
# The key `oc.select` reads, as in `${oc.select:tracker.is_enabled,false}`.
_SELECT_KEY: re.Pattern[str] = re.compile(r"(?<!\\)\$\{\s*oc\.select\s*:\s*([^${},\s]+)")
_BRACKET: re.Pattern[str] = re.compile(r"\[\s*['\"]?([^\]'\"]*?)['\"]?\s*\]")


class DependencyFinder:
    """
    Finds which loaded config wrote each key, and which interpolations read keys another wrote.

    Which config wrote a value is decided as Hydra merges them: each loaded file is
    placed at its package in defaults list order, and the last file setting a key
    wrote it. Configs that are not files, such as structured configs, write
    nothing. Interpolations reading a value from the config that holds them are
    left out.

    Parameters
    ----------
    contents : FileContentCache
        Contents of the directory's files, so unchanged files are not loaded again.
    """

    def __init__(self, contents: FileContentCache) -> None:
        self._contents: FileContentCache = contents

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
            content: object = self._contents.content(file)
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
        for key, text in self._interpolations(RawContent.of(config), ()):
            config_path: str | None = writers.writer_of(key)
            if config_path is None:
                continue
            for target in self._references(text, key):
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

    def _references(self, text: str, key: tuple[str, ...]) -> list[tuple[str, ...]]:
        references: list[tuple[str, ...]] = []
        for match in (*_NODE_INTERPOLATION.finditer(text), *_SELECT_KEY.finditer(text)):
            reference: tuple[str, ...] | None = self._absolute(match.group(1), key)
            if reference is not None:
                references.append(reference)
        return references

    @staticmethod
    def _absolute(reference: str, key: tuple[str, ...]) -> tuple[str, ...] | None:
        # `${.x}` reads a sibling of the interpolated key, and each further leading dot one level up.
        dotted: str = _BRACKET.sub(r".\1", reference)
        relative: str = dotted.lstrip(".")
        depth: int = len(dotted) - len(relative)
        parts: tuple[str, ...] = tuple(part for part in relative.split(".") if part)
        if not parts:
            return None
        if depth == 0:
            return parts
        parent: tuple[str, ...] = key[:-1]
        if depth - 1 > len(parent):
            return None
        return (*parent[: len(parent) - (depth - 1)], *parts)

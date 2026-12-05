"""Composition of the primary config with Hydra."""

from __future__ import annotations

import copy
import threading
from collections.abc import Generator
from contextlib import contextmanager
from typing import ClassVar, cast

import yaml
from hydra import compose, initialize_config_dir
from hydra.core.config_loader import ConfigLoader
from hydra.core.default_element import ResultDefault
from hydra.core.global_hydra import GlobalHydra
from hydra.core.object_type import ObjectType
from hydra.errors import HydraException
from hydra.types import RunMode
from omegaconf import DictConfig, OmegaConf, open_dict
from omegaconf.errors import OmegaConfBaseException

from ..content.hydra_keys import HYDRA_NODE
from ..directory.file_content_cache import FileContentCache
from ..directory.file_listing import FileListing
from ..directory.files import DirectoryFiles
from .config_dependency import ConfigDependency
from .config_group import ConfigGroup
from .config_source import ConfigSource
from .dependency_finder import DependencyFinder
from .error import CompositionError
from .key_writers import KeyWriters
from .result import CompositionResult

_REJECTIONS: tuple[type[Exception], ...] = (HydraException, OmegaConfBaseException, yaml.YAMLError)
"""Errors with which Hydra, OmegaConf and the YAML parser reject a config."""


class ConfigComposer:
    """
    Composes the primary config of a config directory with Hydra, as the application would without overrides.

    Hydra's global state is replaced only while composing and restored afterwards,
    so an application running under ``@hydra.main`` keeps its own.

    Parameters
    ----------
    directory : DirectoryFiles
        Directory holding the primary config and the group directories.
    config_name : str
        Name of the primary config, without ``.yaml``.
    version_base : str
        Hydra version whose defaults the composition follows.

    Raises
    ------
    ValueError
        If ``config_name`` is empty.
    """

    _HYDRA_LOCK: ClassVar[threading.Lock] = threading.Lock()
    """Held while Hydra's global state is replaced, by every composer of the process."""

    def __init__(self, directory: DirectoryFiles, config_name: str, version_base: str = "1.3") -> None:
        if not config_name:
            raise ValueError("config_name must not be empty")
        self._directory: DirectoryFiles = directory
        self._config_name: str = config_name
        self._version_base: str = version_base
        self._dependency_finder: DependencyFinder = DependencyFinder(FileContentCache(directory))

    def compose(self) -> CompositionResult:
        """
        Compose the primary config as the files are now written.

        Thread-safe; compositions run one at a time.

        Returns
        -------
        CompositionResult
            The composed config, its groups, the configs and files it loads, their
            dependencies, and the config that wrote each key.

        Raises
        ------
        CompositionError
            If Hydra, OmegaConf or the YAML parser rejects the config, or a loaded file cannot be read.
        """
        with self._HYDRA_LOCK, self._isolated_hydra() as loader:
            options: dict[str, tuple[str, ...]] = self._group_options(loader, "")
            with_hydra: DictConfig = self._run()
            choices: dict[str, str | None] = self._choices(with_hydra)
            loaded: list[ResultDefault] = self._loaded(loader)
            config: DictConfig = self._without_hydra(with_hydra)
            listing: FileListing = self._directory.listing()
            try:
                writers: KeyWriters = self._dependency_finder.writers(loaded, listing)
            except (OSError, yaml.YAMLError) as error:
                raise CompositionError(f"Could not read a loaded config: {error}") from error
            dependencies: tuple[ConfigDependency, ...] = self._dependency_finder.find(config, writers)
        return CompositionResult(
            config=config,
            groups=tuple(
                ConfigGroup(path=key, options=options[self._group_of(key)], selected=choices.get(key))
                for key in self._group_keys(options, choices)
            ),
            sources=self._sources(loaded, listing),
            files=listing.files(
                {file for default in loaded if (file := listing.file_of(default.config_path or "")) is not None}
            ),
            dependencies=dependencies,
            writers=writers,
        )

    def options_of(self, group: str) -> tuple[str, ...]:
        """
        Options of a config group, as Hydra finds them, Hydra's own groups such as ``hydra/launcher`` included.

        Thread-safe.

        Parameters
        ----------
        group : str
            Group path from the top of the config directory, such as ``detector/backbone``.

        Returns
        -------
        tuple[str, ...]
            The options, sorted; empty for a path that is not a group.

        Raises
        ------
        CompositionError
            If Hydra cannot search the config directory.
        """
        with self._HYDRA_LOCK, self._isolated_hydra() as loader:
            try:
                return self._options(loader, group, ObjectType.CONFIG)
            except _REJECTIONS as error:
                raise CompositionError(str(error)) from error

    def _loaded(self, loader: ConfigLoader) -> list[ResultDefault]:
        try:
            computed: object = loader.compute_defaults_list(self._config_name, [], RunMode.RUN)
        except _REJECTIONS as error:
            raise CompositionError(str(error)) from error
        defaults: object = getattr(computed, "defaults", None)
        if not isinstance(defaults, list):
            raise CompositionError("Hydra returned no defaults list")
        return [
            default
            for default in cast(list[object], defaults)
            if isinstance(default, ResultDefault)
            and default.config_path is not None
            and default.config_path.split("/", 1)[0] != HYDRA_NODE
        ]

    def _sources(self, loaded: list[ResultDefault], listing: FileListing) -> ConfigSource:
        children: dict[str, list[ResultDefault]] = {}
        primary: ResultDefault | None = None
        for default in loaded:
            if default.primary:
                primary = default
            elif default.parent is not None:
                children.setdefault(default.parent, []).append(default)

        def source(default: ResultDefault) -> ConfigSource:
            path: str = default.config_path or ""
            return ConfigSource(
                config_path=path,
                file=listing.file_of(path),
                group=path.rsplit("/", 1)[0] if "/" in path else None,
                package=default.package or "",
                children=tuple(source(child) for child in children.get(path, [])),
            )

        if primary is None:
            raise CompositionError("Hydra loaded no primary config")
        return source(primary)

    @contextmanager
    def _isolated_hydra(self) -> Generator[ConfigLoader]:
        previous: GlobalHydra = GlobalHydra.instance()
        isolated: GlobalHydra = copy.copy(previous)
        isolated.clear()
        GlobalHydra.set_instance(isolated)
        try:
            with initialize_config_dir(
                config_dir=str(self._directory.root), job_name="hydra_ui", version_base=self._version_base
            ):
                yield GlobalHydra.instance().config_loader()
        finally:
            GlobalHydra.set_instance(previous)

    def _run(self) -> DictConfig:
        try:
            return compose(config_name=self._config_name, return_hydra_config=True)
        except _REJECTIONS as error:
            raise CompositionError(str(error)) from error

    def _group_options(self, loader: ConfigLoader, parent: str) -> dict[str, tuple[str, ...]]:
        options: dict[str, tuple[str, ...]] = {}
        for name in self._options(loader, parent, ObjectType.GROUP):
            path: str = f"{parent}/{name}" if parent else name
            if path == HYDRA_NODE:
                continue
            options[path] = self._options(loader, path, ObjectType.CONFIG)
            options.update(self._group_options(loader, path))
        return options

    def _options(self, loader: ConfigLoader, group: str, kind: ObjectType) -> tuple[str, ...]:
        # Naming the primary config makes Hydra search the directories its hydra.searchpath adds as well.
        return tuple(sorted(loader.get_group_options(group, results_filter=kind, config_name=self._config_name)))

    @staticmethod
    def _group_of(key: str) -> str:
        # Choices of a group placed under another package are keyed `group@package`, as in the defaults list.
        return key.split("@", 1)[0]

    def _group_keys(self, options: dict[str, tuple[str, ...]], choices: dict[str, str | None]) -> list[str]:
        placed: set[str] = {key for key in choices if "@" in key and self._group_of(key) in options}
        placed_groups: set[str] = {self._group_of(key) for key in placed}
        keys: set[str] = set(placed)
        for path in options:
            if path not in placed_groups and ("/" not in path or path in choices):
                keys.add(path)
        return sorted(keys)

    @staticmethod
    def _choices(config: DictConfig) -> dict[str, str | None]:
        container: object = OmegaConf.to_container(config.hydra.runtime.choices)
        if not isinstance(container, dict):
            raise CompositionError("Hydra returned no group choices")
        return {
            str(path): option if isinstance(option, str) else None
            for path, option in cast(dict[object, object], container).items()
            if not str(path).startswith(f"{HYDRA_NODE}/")
        }

    @staticmethod
    def _without_hydra(config: DictConfig) -> DictConfig:
        with open_dict(config):
            del config[HYDRA_NODE]
        return config

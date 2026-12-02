"""Composition of Hydra configs from a selection."""

from __future__ import annotations

import copy
import threading
from collections.abc import Generator
from contextlib import contextmanager
from itertools import groupby
from typing import ClassVar, cast

from hydra import compose, initialize_config_dir
from hydra.core.config_loader import ConfigLoader
from hydra.core.default_element import ResultDefault
from hydra.core.global_hydra import GlobalHydra
from hydra.core.object_type import ObjectType
from hydra.errors import HydraException
from hydra.types import RunMode
from omegaconf import DictConfig, OmegaConf, open_dict
from omegaconf.errors import OmegaConfBaseException

from ..directory.config_directory import ConfigDirectory
from ..directory.config_file import ConfigFile
from ..directory.file_content_cache import FileContentCache
from ..json_value import JsonValue
from .composition import Composition
from .composition_error import CompositionError
from .config_dependency import ConfigDependency
from .config_group import ConfigGroup
from .config_selection import ConfigSelection
from .config_source import ConfigSource
from .dependency_finder import DependencyFinder
from .edit_overrides import EditOverrides
from .override_formatter import OverrideFormatter
from .value_override_builder import ValueOverrideBuilder

_HYDRA_NODE: str = "hydra"


class ConfigComposer:
    """
    Composes the primary config of a config directory with Hydra, as a command line with overrides would.

    Group choices are turned into overrides parent before child, so that a nested
    group introduced by a newly chosen option can be chosen too. Edits that no
    longer apply, such as a value whose key the chosen option lacks, are dropped
    instead of failing the composition. Hydra's global state is replaced only
    while composing and restored afterwards, so an application running under
    ``@hydra.main`` keeps its own.

    Parameters
    ----------
    directory : ConfigDirectory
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

    def __init__(self, directory: ConfigDirectory, config_name: str, version_base: str = "1.3") -> None:
        if not config_name:
            raise ValueError("config_name must not be empty")
        self._directory: ConfigDirectory = directory
        self._config_name: str = config_name
        self._version_base: str = version_base
        self._formatter: OverrideFormatter = OverrideFormatter()
        self._value_overrides: ValueOverrideBuilder = ValueOverrideBuilder(self._formatter)
        self._dependency_finder: DependencyFinder = DependencyFinder(directory, FileContentCache(directory))

    def compose(self, selection: ConfigSelection) -> Composition:
        """
        Compose the primary config with a selection.

        Thread-safe; compositions run one at a time.

        Parameters
        ----------
        selection : ConfigSelection
            Group choices and values to apply.

        Returns
        -------
        Composition
            The composed config and the edits that took effect.

        Raises
        ------
        CompositionError
            If the selection names an unknown group or option, or Hydra rejects it.
        """
        with self._HYDRA_LOCK, self._isolated_hydra() as loader:
            options: dict[str, tuple[str, ...]] = self._group_options(loader, "")
            self._validate(selection, options)
            default_choices: dict[str, str | None] = self._choices(self._run([]))
            groups: EditOverrides[str | None] = self._group_overrides(selection, default_choices)
            baseline_with_hydra: DictConfig = self._run(list(groups.overrides))
            loaded: list[ResultDefault] = self._loaded(loader, list(groups.overrides))
            choices: dict[str, str | None] = self._choices(baseline_with_hydra)
            baseline: DictConfig = self._without_hydra(baseline_with_hydra)
            values: EditOverrides[JsonValue] = self._value_overrides.build(selection.values, baseline)
            overrides: tuple[str, ...] = groups.overrides + values.overrides
            config: DictConfig = self._without_hydra(self._run(list(overrides))) if values.overrides else baseline
            dependencies: tuple[ConfigDependency, ...] = self._dependency_finder.find(loaded, config)
        return Composition(
            config=config,
            groups=tuple(
                ConfigGroup(
                    path=key,
                    options=options[self._group_of(key)],
                    selected=choices.get(key),
                    default_selected=default_choices.get(key),
                )
                for key in self._group_keys(options, choices, default_choices)
            ),
            overrides=overrides,
            selection=ConfigSelection(groups=groups.effective, values=values.effective),
            dropped_groups=groups.dropped,
            dropped_values=values.dropped,
            sources=self._sources(loaded),
            files=self._files(loaded),
            dependencies=dependencies,
        )

    def _group_overrides(
        self, selection: ConfigSelection, default_choices: dict[str, str | None]
    ) -> EditOverrides[str | None]:
        overrides: list[str] = []
        effective: dict[str, str | None] = {}
        dropped: list[str] = []
        choices: dict[str, str | None] = default_choices
        is_stale: bool = False
        for _, level in groupby(
            sorted(selection.groups, key=lambda path: (path.count("/"), path)), key=lambda path: path.count("/")
        ):
            if is_stale:
                choices = self._choices(self._run(overrides))
                is_stale = False
            for path in level:
                option: str | None = selection.groups[path]
                is_in_use: bool = path in choices
                if is_in_use and choices[path] == option:
                    continue
                if not is_in_use and (option is None or "/" in self._group_of(path)):
                    if option is not None:
                        dropped.append(path)
                    continue
                overrides.append(self._formatter.group(path, option, is_in_use))
                effective[path] = option
                is_stale = True
        return EditOverrides(overrides=tuple(overrides), effective=effective, dropped=tuple(dropped))

    def _loaded(self, loader: ConfigLoader, group_overrides: list[str]) -> list[ResultDefault]:
        # Value overrides never change which configs are loaded, so the group overrides decide the defaults list.
        try:
            computed: object = loader.compute_defaults_list(self._config_name, group_overrides, RunMode.RUN)
        except (HydraException, OmegaConfBaseException) as error:
            raise CompositionError(str(error)) from error
        defaults: object = getattr(computed, "defaults", None)
        if not isinstance(defaults, list):
            raise CompositionError("Hydra returned no defaults list")
        return [
            default
            for default in cast(list[object], defaults)
            if isinstance(default, ResultDefault)
            and default.config_path is not None
            and default.config_path.split("/", 1)[0] != _HYDRA_NODE
        ]

    def _sources(self, loaded: list[ResultDefault]) -> ConfigSource:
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
                file=self._directory.file_of(path),
                group=path.rsplit("/", 1)[0] if "/" in path else None,
                package=default.package or "",
                children=tuple(source(child) for child in children.get(path, [])),
            )

        if primary is None:
            raise CompositionError("Hydra loaded no primary config")
        return source(primary)

    def _files(self, loaded: list[ResultDefault]) -> tuple[ConfigFile, ...]:
        loaded_files: set[str] = {
            file for default in loaded if (file := self._directory.file_of(default.config_path or "")) is not None
        }
        return tuple(ConfigFile(path=path, is_in_use=path in loaded_files) for path in self._directory.list_files())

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

    def _run(self, overrides: list[str]) -> DictConfig:
        try:
            return compose(config_name=self._config_name, overrides=overrides, return_hydra_config=True)
        except (HydraException, OmegaConfBaseException) as error:
            raise CompositionError(str(error)) from error

    def _group_options(self, loader: ConfigLoader, parent: str) -> dict[str, tuple[str, ...]]:
        options: dict[str, tuple[str, ...]] = {}
        for name in loader.list_groups(parent):
            path: str = f"{parent}/{name}" if parent else name
            if path == _HYDRA_NODE:
                continue
            options[path] = tuple(sorted(loader.get_group_options(path, results_filter=ObjectType.CONFIG)))
            options.update(self._group_options(loader, path))
        return options

    @staticmethod
    def _group_of(key: str) -> str:
        # Choices of a group placed under another package are keyed `group@package`, as in the defaults list.
        return key.split("@", 1)[0]

    def _group_keys(
        self,
        options: dict[str, tuple[str, ...]],
        choices: dict[str, str | None],
        default_choices: dict[str, str | None],
    ) -> list[str]:
        placed: set[str] = {
            key for key in (*default_choices, *choices) if "@" in key and self._group_of(key) in options
        }
        placed_groups: set[str] = {self._group_of(key) for key in placed}
        keys: set[str] = set(placed)
        for path in options:
            if path not in placed_groups and ("/" not in path or path in choices):
                keys.add(path)
        return sorted(keys)

    def _validate(self, selection: ConfigSelection, options: dict[str, tuple[str, ...]]) -> None:
        for key, option in selection.groups.items():
            path: str = self._group_of(key)
            if path not in options:
                raise CompositionError(f"Unknown config group: {key}")
            if option is not None and option not in options[path]:
                raise CompositionError(f"Unknown option of {key}: {option}")

    @staticmethod
    def _choices(config: DictConfig) -> dict[str, str | None]:
        container: object = OmegaConf.to_container(config.hydra.runtime.choices)
        if not isinstance(container, dict):
            raise CompositionError("Hydra returned no group choices")
        return {
            str(path): option if isinstance(option, str) else None
            for path, option in cast(dict[object, object], container).items()
            if not str(path).startswith(f"{_HYDRA_NODE}/")
        }

    @staticmethod
    def _without_hydra(config: DictConfig) -> DictConfig:
        with open_dict(config):
            del config[_HYDRA_NODE]
        return config

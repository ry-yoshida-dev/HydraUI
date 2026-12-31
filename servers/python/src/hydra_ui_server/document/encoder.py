"""Encoding of compositions into the documents the browser shows."""

from __future__ import annotations

from enum import Enum
from typing import cast

from omegaconf import MISSING, DictConfig, ListConfig, OmegaConf
from omegaconf.errors import OmegaConfBaseException

from ..composition.config_source import ConfigSource
from ..composition.interpolation_target_finder import InterpolationTargetFinder
from ..composition.key_writers import KeyWriters
from ..composition.result import CompositionResult
from ..content.json_converter import JsonConverter
from ..content.json_value import JsonValue
from ..content.raw_content_converter import RawContentConverter
from .node_kind import NodeKind
from .value_type import ValueType


class DocumentEncoder:
    """
    Turns a composition into the document of ``spec/config-protocol.md``.

    Mappings become sections; every other value becomes a field, naming the
    loaded config that wrote it. Keys that are
    neither strings nor integers cannot be overridden and are left out. Interpolations
    are kept with their resolved value, and a failed resolution is reported on
    the field instead of failing the document.
    """

    def __init__(self) -> None:
        self._converter: JsonConverter = JsonConverter()
        self._target_finder: InterpolationTargetFinder = InterpolationTargetFinder()

    def encode(self, composition: CompositionResult) -> dict[str, JsonValue]:
        """
        Encode a composition.

        Parameters
        ----------
        composition : CompositionResult
            Composition to encode.

        Returns
        -------
        dict[str, JsonValue]
            The document, ready for ``json.dumps``.
        """
        return {
            "groups": [
                {"path": group.path, "options": list(group.options), "selected": group.selected}
                for group in composition.groups
            ],
            "root": self._section(
                composition.config, RawContentConverter.convert(composition.config), (), composition.writers
            ),
            "sources": self._source(composition.sources),
            "files": [{"path": file.path, "isInUse": file.is_in_use} for file in composition.files],
            "dependencies": [
                {
                    "configPath": dependency.config_path,
                    "targetConfigPath": dependency.target_config_path,
                    "key": dependency.key,
                    "targetKey": dependency.target_key,
                }
                for dependency in composition.dependencies
            ],
        }

    def _source(self, source: ConfigSource) -> dict[str, JsonValue]:
        return {
            "configPath": source.config_path,
            "file": source.file,
            "group": source.group,
            "package": source.package,
            "children": [self._source(child) for child in source.children],
        }

    def _section(
        self, config: DictConfig, raw: object, keys: tuple[str, ...], writers: KeyWriters
    ) -> dict[str, JsonValue]:
        # `raw` is the part of the root's raw content under this section, converted once for the whole document.
        children: list[JsonValue] = []
        if isinstance(raw, dict):
            for key, value in cast(dict[object, object], raw).items():
                if isinstance(key, str | int):
                    children.append(self._node(config, key, value, keys, writers))
        return {
            "kind": NodeKind.SECTION.value,
            "key": keys[-1] if keys else "",
            "path": ".".join(keys),
            "children": children,
        }

    def _node(
        self, parent: DictConfig, key: str | int, raw: object, parent_keys: tuple[str, ...], writers: KeyWriters
    ) -> dict[str, JsonValue]:
        keys: tuple[str, ...] = (*parent_keys, str(key))
        field: dict[str, JsonValue] = {
            "kind": NodeKind.FIELD.value,
            "key": keys[-1],
            "path": ".".join(keys),
            "writer": writers.writer_of(keys),
        }
        if raw == MISSING:
            return field | {"type": ValueType.ANY.value, "value": None, "isMissing": True}
        if OmegaConf.is_interpolation(parent, key):
            targets: list[JsonValue] = [".".join(target) for target in self._target_finder.find_targets(str(raw), keys)]
            interpolation: dict[str, JsonValue] = {"interpolation": str(raw), "interpolationTargets": targets}
            return field | interpolation | self._resolve(parent, key)
        child: object = parent[key]
        if isinstance(child, DictConfig):
            return self._section(child, raw, keys, writers)
        if isinstance(child, ListConfig):
            # Items of a list may be interpolations too; the field carries the list they resolve to.
            return field | self._resolve(parent, key)
        return field | self._typed(raw)

    def _resolve(self, parent: DictConfig, key: str | int) -> dict[str, JsonValue]:
        try:
            resolved: object = parent[key]
            if isinstance(resolved, DictConfig | ListConfig):
                resolved = OmegaConf.to_container(resolved, resolve=True, enum_to_str=False)
        except OmegaConfBaseException as error:
            return {"type": ValueType.ANY.value, "value": None, "resolutionError": str(error)}
        return self._typed(resolved)

    def _typed(self, value: object) -> dict[str, JsonValue]:
        match value:
            case Enum():
                return {
                    "type": ValueType.ENUM.value,
                    "value": value.name,
                    "choices": [member.name for member in type(value)],
                }
            case bool():
                return {"type": ValueType.BOOLEAN.value, "value": value}
            case int():
                return {"type": ValueType.INTEGER.value, "value": value}
            case float():
                return {"type": ValueType.FLOAT.value, "value": self._converter.convert(value)}
            case str():
                return {"type": ValueType.STRING.value, "value": value}
            case list():
                return {"type": ValueType.LIST.value, "value": self._converter.convert(cast(list[object], value))}
            case _:
                return {"type": ValueType.ANY.value, "value": self._converter.convert(value)}

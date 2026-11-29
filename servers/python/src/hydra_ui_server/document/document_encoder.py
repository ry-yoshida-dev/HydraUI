"""Encoding of compositions into the documents the browser shows."""

from __future__ import annotations

import math
from enum import Enum
from typing import cast

from omegaconf import MISSING, DictConfig, ListConfig, OmegaConf
from omegaconf.errors import OmegaConfBaseException

from ..composition.composition import Composition
from ..composition.config_source import ConfigSource
from ..json_value import JsonValue
from .value_type import ValueType


class DocumentEncoder:
    """
    Turns a composition into the document of ``spec/config-protocol.md``.

    Mappings become sections; every other value becomes a field. Keys that are
    neither strings nor integers cannot be overridden and are left out. Interpolations
    are kept with their resolved value, and a failed resolution is reported on
    the field instead of failing the document.
    """

    def encode(self, composition: Composition) -> dict[str, JsonValue]:
        """
        Encode a composition.

        Parameters
        ----------
        composition : Composition
            Composition to encode.

        Returns
        -------
        dict[str, JsonValue]
            The document, ready for ``json.dumps``.
        """
        return {
            "selection": {
                "groups": dict(composition.selection.groups),
                "values": dict(composition.selection.values),
            },
            "groups": [
                {
                    "path": group.path,
                    "options": list(group.options),
                    "selected": group.selected,
                    "defaultSelected": group.default_selected,
                }
                for group in composition.groups
            ],
            "root": self._section(composition.config, ""),
            "overrides": list(composition.overrides),
            "droppedGroups": list(composition.dropped_groups),
            "droppedValues": list(composition.dropped_values),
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

    def _section(self, config: DictConfig, path: str) -> dict[str, JsonValue]:
        raw: object = OmegaConf.to_container(config, resolve=False, throw_on_missing=False, enum_to_str=False)
        children: list[JsonValue] = []
        if isinstance(raw, dict):
            for key, value in cast(dict[object, object], raw).items():
                if isinstance(key, str | int):
                    children.append(self._node(config, key, value, path))
        return {"kind": "section", "key": path.rsplit(".", 1)[-1], "path": path, "children": children}

    def _node(self, parent: DictConfig, key: str | int, raw: object, parent_path: str) -> dict[str, JsonValue]:
        name: str = str(key)
        path: str = f"{parent_path}.{name}" if parent_path else name
        field: dict[str, JsonValue] = {"kind": "field", "key": name, "path": path}
        if raw == MISSING:
            return field | {"type": ValueType.ANY.value, "value": None, "isMissing": True}
        if OmegaConf.is_interpolation(parent, key):
            return field | {"interpolation": str(raw)} | self._resolve(parent, key)
        child: object = parent[key]
        if isinstance(child, DictConfig):
            return self._section(child, path)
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
                return {"type": ValueType.FLOAT.value, "value": self._json(value)}
            case str():
                return {"type": ValueType.STRING.value, "value": value}
            case list():
                return {"type": ValueType.LIST.value, "value": self._json(cast(list[object], value))}
            case _:
                return {"type": ValueType.ANY.value, "value": self._json(value)}

    def _json(self, value: object) -> JsonValue:
        match value:
            case None | bool() | int() | str():
                return value
            case float():
                # JSON has no NaN or infinity; they travel as the strings JavaScript prints for them.
                if math.isnan(value):
                    return "NaN"
                if math.isinf(value):
                    return "Infinity" if value > 0 else "-Infinity"
                return value
            case Enum():
                return value.name
            case list():
                return [self._json(item) for item in cast(list[object], value)]
            case dict():
                return {str(key): self._json(item) for key, item in cast(dict[object, object], value).items()}
            case _:
                return str(value)

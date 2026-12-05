"""Keys of a YAML file as the browser shows them."""

from __future__ import annotations

from collections.abc import Iterable
from typing import cast

from ruamel.yaml.comments import CommentedMap, CommentedSeq

from ..content.hydra_keys import DEFAULTS_KEY, SELF_REFERENCE
from ..content.json_converter import JsonConverter
from ..content.json_value import JsonValue
from .entry_kind import EntryKind
from .entry_type import EntryType
from .reference_key import ReferenceKey

_UNREAD: object = object()
"""Stands for a value Hydra's reading of the file has no counterpart of."""


class EntryReader:
    """
    Reads the keys of a parsed YAML file, typed as Hydra reads their values.

    Keys, their order and their comments come from the file as ruamel.yaml reads
    it; the values come from the file as Hydra reads it, where the two line up, so
    ``flag: yes`` is a boolean in the editor as it is in the composed config.
    """

    def __init__(self) -> None:
        self._converter: JsonConverter = JsonConverter()

    def entries(self, root: CommentedMap, read: object) -> list[JsonValue]:
        """
        Entries of the keys of a file, nested as written.

        Parameters
        ----------
        root : CommentedMap
            Top-level mapping of the file as ruamel.yaml reads it.
        read : object
            The file as Hydra reads it, plain dicts and lists.

        Returns
        -------
        list[JsonValue]
            One entry per key, as ``spec/config-protocol.md`` describes them.
        """
        return self._entries(root, read)

    def layout(self, root: CommentedMap) -> JsonValue:
        """
        Which keys and references a file holds, without their values.

        Parameters
        ----------
        root : CommentedMap
            Top-level mapping of the file.

        Returns
        -------
        JsonValue
            Mappings as objects of the layouts of their keys, the defaults list as
            the references it names, lists holding mappings as lists of the
            layouts of their items, and every other value as ``None``; equal for
            two files whose keys and references are the same.
        """
        layout: dict[str, JsonValue] = {}
        for key, value in self._pairs(root):
            if str(key) == DEFAULTS_KEY and isinstance(value, CommentedSeq):
                layout[str(key)] = [self._reference_of(item) for item in cast(Iterable[object], value)]
            else:
                layout[str(key)] = self._layout_of(value)
        return layout

    def _layout_of(self, value: object) -> JsonValue:
        match value:
            case CommentedMap():
                return {str(key): self._layout_of(item) for key, item in self._pairs(value)}
            case CommentedSeq():
                items: list[JsonValue] = [self._layout_of(item) for item in cast(Iterable[object], value)]
                return items if any(item is not None for item in items) else None
            case _:
                return None

    @staticmethod
    def _reference_of(item: object) -> JsonValue:
        if isinstance(item, CommentedMap) and len(item) == 1:
            key: ReferenceKey = ReferenceKey.of(str(next(iter(cast(Iterable[object], item)))))
            return f"{key.group}@{key.package}" if key.package is not None else key.group
        return SELF_REFERENCE if item == SELF_REFERENCE else str(item)

    def _entries(self, mapping: CommentedMap, read: object) -> list[JsonValue]:
        pairs: list[tuple[object, object]] = self._pairs(mapping)
        read_values: list[object] = self._read_values([key for key, _ in pairs], read)
        entries: list[JsonValue] = []
        for (key, value), read_value in zip(pairs, read_values, strict=True):
            name: str = str(key)
            comment: str | None = self._comment(mapping, key)
            if isinstance(value, CommentedMap):
                entries.append(
                    {
                        "key": name,
                        "kind": EntryKind.MAPPING.value,
                        "comment": comment,
                        "entries": self._entries(value, read_value),
                    }
                )
                continue
            entry_type, plain = self._typed(value if read_value is _UNREAD else read_value)
            entries.append(
                {
                    "key": name,
                    "kind": EntryKind.VALUE.value,
                    "type": entry_type.value,
                    "value": plain,
                    "comment": comment,
                }
            )
        return entries

    @staticmethod
    def _read_values(keys: list[object], read: object) -> list[object]:
        if not isinstance(read, dict):
            return [_UNREAD] * len(keys)
        read_map: dict[object, object] = cast(dict[object, object], read)
        by_name: dict[str, object] = {str(key): value for key, value in read_map.items()}
        names: list[str] = [str(key) for key in keys]
        # Matched by name where the names agree: the two readers order keys merged in with `<<` differently.
        if len(by_name) == len(read_map) and set(names) == set(by_name):
            return [by_name[name] for name in names]
        # Otherwise by position: Hydra may read a key such as `on` as another scalar than ruamel.yaml does.
        return list(read_map.values()) if len(read_map) == len(keys) else [_UNREAD] * len(keys)

    @staticmethod
    def _pairs(mapping: CommentedMap) -> list[tuple[object, object]]:
        keys: Iterable[object] = cast(Iterable[object], mapping)
        return [(key, cast(object, mapping[key])) for key in keys]

    @staticmethod
    def _comment(mapping: CommentedMap, key: object) -> str | None:
        comments: object = getattr(getattr(mapping, "ca", None), "items", None)
        if not isinstance(comments, dict):
            return None
        tokens: object = cast(dict[object, object], comments).get(key)
        if not isinstance(tokens, list) or len(cast(list[object], tokens)) < 3:
            return None
        token: object = cast(list[object], tokens)[2]
        text: object = getattr(token, "value", None)
        if not isinstance(text, str):
            return None
        # The token also carries the comment lines below the key, which belong to the next key.
        first_line: str = text.split("\n", 1)[0].strip()
        if not first_line.startswith("#"):
            return None
        return first_line.lstrip("#").strip() or None

    def _typed(self, value: object) -> tuple[EntryType, JsonValue]:
        match value:
            case bool():
                return EntryType.BOOLEAN, value
            case int():
                return EntryType.INTEGER, int(value)
            case float():
                return EntryType.FLOAT, self._converter.convert(float(value))
            case str():
                return EntryType.STRING, str(value)
            case None:
                return EntryType.NULL, None
            case list() if all(EntryType.is_list_item(item) for item in cast(list[object], value)):
                return EntryType.LIST, [self._converter.convert(item) for item in cast(list[object], value)]
            case _:
                return EntryType.OTHER, self._converter.convert(value)

"""Keys of a YAML file as the browser shows them."""

from __future__ import annotations

from collections.abc import Iterable
from typing import cast

from ruamel.yaml.comments import CommentedMap, CommentedSeq

from ..content.hydra_keys import DEFAULTS_KEY, SELF_REFERENCE
from ..content.json_converter import JsonConverter
from ..content.json_value import JsonValue
from .entry_layout import EntryLayout
from .entry_type import EntryType
from .file_entry import FileEntry
from .leading_comments import LeadingComments
from .mapping_entry import MappingEntry
from .node_attribute_reader import NodeAttributeReader
from .reference_key import ReferenceKey
from .value_entry import ValueEntry
from .written_lines import WrittenLines

_UNREAD: object = object()
"""Stands for a value Hydra's reading of the file has no counterpart of."""


class EntryReader:
    """
    Reads the keys of a parsed YAML file, typed as Hydra reads their values.

    Keys, their order, their comments and their lines come from the file as
    ruamel.yaml reads it; the values come from the file as Hydra reads it, where
    the two line up, so ``flag: yes`` is a boolean in the editor as it is in the
    composed config.
    """

    def __init__(self) -> None:
        self._converter: JsonConverter = JsonConverter()

    def entries(self, root: CommentedMap, read: object, text: str) -> tuple[FileEntry, ...]:
        """
        Keys of a file, nested as written.

        Parameters
        ----------
        root : CommentedMap
            Top-level mapping of the file as ruamel.yaml reads it.
        read : object
            The file as Hydra reads it, plain dicts and lists.
        text : str
            Text of the file ``root`` was read from.

        Returns
        -------
        tuple[FileEntry, ...]
            One entry per key.
        """
        return self._entries(root, read, WrittenLines(text), is_top=True)

    def shape(self, root: CommentedMap) -> JsonValue:
        """
        Which keys and references a file holds, without their values.

        Parameters
        ----------
        root : CommentedMap
            Top-level mapping of the file.

        Returns
        -------
        JsonValue
            Mappings as objects of the shapes of their keys, the defaults list as
            the references it names, lists holding mappings as lists of the
            shapes of their items, and every other value as ``None``; equal for
            two files whose keys and references are the same.
        """
        shape: dict[str, JsonValue] = {}
        for key, value in self._pairs(root):
            if str(key) == DEFAULTS_KEY and isinstance(value, CommentedSeq):
                shape[str(key)] = [self._reference_of(item) for item in cast(Iterable[object], value)]
            else:
                shape[str(key)] = self._shape_of(value)
        return shape

    def _shape_of(self, value: object) -> JsonValue:
        match value:
            case CommentedMap():
                return {str(key): self._shape_of(item) for key, item in self._pairs(value)}
            case CommentedSeq():
                items: list[JsonValue] = [self._shape_of(item) for item in cast(Iterable[object], value)]
                return items if any(item is not None for item in items) else None
            case _:
                return None

    @staticmethod
    def _reference_of(item: object) -> JsonValue:
        key: ReferenceKey | None = ReferenceKey.from_entry(item)
        if key is not None:
            return key.identity
        return SELF_REFERENCE if item == SELF_REFERENCE else str(item)

    def _entries(self, mapping: CommentedMap, read: object, lines: WrittenLines, is_top: bool) -> tuple[FileEntry, ...]:
        pairs: list[tuple[object, object]] = self._pairs(mapping)
        read_values: list[object] = self._read_values([key for key, _ in pairs], read)
        # Keys of an inline mapping have no lines of their own.
        is_laid_out: bool = not NodeAttributeReader.is_inline(mapping)
        entries: list[FileEntry] = []
        for (key, value), read_value in zip(pairs, read_values, strict=True):
            name: str = str(key)
            token: object | None = NodeAttributeReader.end_comment_of(mapping, key)
            comment: str | None = self._comment(token)
            items: object = value if is_top and name == DEFAULTS_KEY else None
            layout: EntryLayout | None = self._layout(mapping, key, token, items, lines) if is_laid_out else None
            if isinstance(value, CommentedMap):
                entries.append(MappingEntry(name, comment, self._entries(value, read_value, lines, False), layout))
                continue
            entry_type, plain = self._typed(value if read_value is _UNREAD else read_value)
            entries.append(ValueEntry(name, comment, entry_type, plain, layout))
        return tuple(entries)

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
    def _comment(token: object | None) -> str | None:
        text: object = getattr(token, "value", None)
        if not isinstance(text, str):
            return None
        # The token also carries the comment lines below the key, which belong to the next key.
        first_line: str = text.split("\n", 1)[0].strip()
        if not first_line.startswith("#"):
            return None
        return first_line.lstrip("#").strip() or None

    def _layout(
        self, mapping: CommentedMap, key: object, comment: object, items: object, lines: WrittenLines
    ) -> EntryLayout | None:
        position: tuple[int, int] | None = NodeAttributeReader.position_of(mapping, key)
        if position is None:
            return None
        line: int = position[0]
        return EntryLayout(
            leading_comments=lines.comments_above(line),
            comment_spacing=self._comment_spacing(comment, line, lines),
            item_leading_comments=self._item_comments(items, lines) if isinstance(items, CommentedSeq) else {},
        )

    def _comment_spacing(self, comment: object, line: int, lines: WrittenLines) -> int | None:
        if self._comment(comment) is None:
            return None
        # ruamel.yaml leaves where a comment starts untyped, so it is read through getattr.
        mark: object = getattr(comment, "start_mark", None)
        comment_line: object = getattr(mark, "line", None)
        column: object = getattr(mark, "column", None)
        # A comment ending a value written over several lines is not on the key's line.
        if comment_line != line or not isinstance(column, int):
            return None
        return lines.spaces_before(line, column)

    @staticmethod
    def _item_comments(items: CommentedSeq, lines: WrittenLines) -> dict[str, LeadingComments]:
        comments: dict[str, LeadingComments] = {}
        if NodeAttributeReader.is_inline(items):
            return comments
        for index, item in enumerate(cast(Iterable[object], items)):
            # Only entries `- group: option` written on the line of their `-` are references with lines of their own.
            if not isinstance(item, CommentedMap) or len(item) == 0 or NodeAttributeReader.is_inline(item):
                continue
            position: tuple[int, int] | None = NodeAttributeReader.position_of(items, index)
            if position is None or not lines.starts_item(position[0]):
                continue
            key: ReferenceKey | None = ReferenceKey.from_entry(item)
            if key is not None:
                comments.setdefault(key.identity, lines.comments_above(position[0]))
        return comments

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

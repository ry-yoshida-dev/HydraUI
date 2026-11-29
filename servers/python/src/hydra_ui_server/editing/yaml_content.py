"""Content of a YAML file, read and edited with its comments and layout kept."""

from __future__ import annotations

import hashlib
import io
import itertools
import math
from collections.abc import Callable, Iterable, Sequence
from typing import cast

from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq
from ruamel.yaml.error import YAMLError

from ..json_converter import JsonConverter
from ..json_value import JsonValue
from .edit_operation import EditOperation
from .entry_type import EntryType
from .file_edit import FileEdit
from .file_edit_error import FileEditError
from .reference_edit import ReferenceEdit
from .reference_operation import ReferenceOperation
from .sequence_format import SequenceFormat
from .yaml_stream import YamlStream

_DEFAULT_MAPPING_INDENT: int = 2
_DEFAULT_SEQUENCE_OFFSET: int = 2
_LINE_WIDTH: int = 4096
_DEFAULTS_KEY: str = "defaults"
_SELF: str = "_self_"


class YamlContent:
    """
    Keys and values of a YAML file as the browser edits them, and the text it has after edits.

    Edits keep the comments, the order of keys, the quoting and the indentation
    of the file, so that only the edited lines change.

    Parameters
    ----------
    text : str
        Text of the file.

    Raises
    ------
    FileEditError
        If the text is not YAML.
    """

    def __init__(self, text: str) -> None:
        self._text: str = text
        self._converter: JsonConverter = JsonConverter()
        self._yaml: YamlStream = self._parser(text)
        self._root: CommentedMap | None = self._load(text)

    @property
    def text(self) -> str:
        """Text of the file."""
        return self._text

    @property
    def revision(self) -> str:
        """Fingerprint of the text, telling whether the file changed since it was read."""
        return self.revision_of(self._text)

    @staticmethod
    def revision_of(text: str) -> str:
        """
        Fingerprint of a file's text.

        Parameters
        ----------
        text : str
            Text of the file.

        Returns
        -------
        str
            SHA-256 of the UTF-8 text, in hexadecimal.
        """
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def entries(self) -> list[JsonValue] | None:
        """
        Keys of the file, nested as written.

        Returns
        -------
        list[JsonValue] | None
            One entry per key, as ``spec/config-protocol.md`` describes them;
            ``None`` if the top of the file is not a mapping, so it cannot be
            edited key by key. An empty file has no entries.
        """
        return None if self._root is None else self._entries(self._root)

    def edited(self, edits: Sequence[FileEdit | ReferenceEdit]) -> str:
        """
        Text of the file after edits, made in order.

        Parameters
        ----------
        edits : Sequence[FileEdit | ReferenceEdit]
            Edits of keys and of references of the defaults list, made in order.

        Returns
        -------
        str
            The new text.

        Raises
        ------
        FileEditError
            If the top of the file is not a mapping, or an edit does not fit
            the file as the previous edits leave it.
        """
        if self._root is None:
            raise FileEditError("Only files whose top level is a mapping of keys can be edited")
        root: CommentedMap = self._load(self._text) or CommentedMap()
        for edit in edits:
            match edit:
                case FileEdit():
                    self._apply(root, edit)
                case ReferenceEdit():
                    self._apply_reference(root, edit)
        output: io.StringIO = io.StringIO()
        self._yaml.dump(root, output)
        return output.getvalue()

    def _load(self, text: str) -> CommentedMap | None:
        try:
            data: object = self._yaml.load(text)
        except YAMLError as error:
            raise FileEditError(f"The file is not valid YAML: {error}") from error
        if data is None:
            return CommentedMap()
        return data if isinstance(data, CommentedMap) else None

    @staticmethod
    def _parser(text: str) -> YamlStream:
        # Write nested keys and list items indented as the file already indents them.
        lines: list[str] = [line for line in text.splitlines() if line.strip() and not line.lstrip().startswith("#")]
        mapping_indent: int = _DEFAULT_MAPPING_INDENT
        sequence_offset: int = _DEFAULT_SEQUENCE_OFFSET
        is_mapping_found: bool = False
        is_sequence_found: bool = False
        for parent, child in itertools.pairwise(lines):
            depth: int = YamlContent._indent_of(child) - YamlContent._indent_of(parent)
            if not parent.rstrip().endswith(":") or parent.lstrip().startswith("-") or depth < 0:
                continue
            if child.lstrip().startswith("-") and not is_sequence_found:
                sequence_offset, is_sequence_found = depth, True
            elif not child.lstrip().startswith("-") and depth > 0 and not is_mapping_found:
                mapping_indent, is_mapping_found = depth, True
        yaml: YAML = YAML()
        yaml.preserve_quotes = True
        yaml.width = _LINE_WIDTH
        yaml.indent(mapping=mapping_indent, sequence=sequence_offset + 2, offset=sequence_offset)
        return yaml

    @staticmethod
    def _indent_of(line: str) -> int:
        return len(line) - len(line.lstrip())

    def _entries(self, mapping: CommentedMap) -> list[JsonValue]:
        entries: list[JsonValue] = []
        for key, value in self._pairs(mapping):
            name: str = str(key)
            comment: str | None = self._comment(mapping, key)
            if isinstance(value, CommentedMap):
                entries.append({"key": name, "kind": "mapping", "comment": comment, "entries": self._entries(value)})
                continue
            entry_type, plain = self._typed(value)
            entries.append({"key": name, "kind": "value", "type": entry_type.value, "value": plain, "comment": comment})
        return entries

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
            case float() if math.isfinite(value):
                return EntryType.FLOAT, float(value)
            case str():
                return EntryType.STRING, str(value)
            case None:
                return EntryType.NULL, None
            case list() if all(self._is_scalar(item) for item in cast(list[object], value)):
                return EntryType.LIST, [self._converter.convert(item) for item in cast(list[object], value)]
            case _:
                return EntryType.OTHER, self._converter.convert(value)

    @staticmethod
    def _is_scalar(value: object) -> bool:
        return (
            value is None or isinstance(value, bool | int | str) or (isinstance(value, float) and math.isfinite(value))
        )

    def _apply(self, root: CommentedMap, edit: FileEdit) -> None:
        dotted: str = ".".join(edit.key)
        parent: CommentedMap = self._parent(root, edit.key)
        name: str = edit.key[-1]
        existing: object | None = self._find(parent, name)
        match edit.operation:
            case EditOperation.SET:
                if existing is None:
                    raise FileEditError(f"{dotted} is not in the file")
                current: object = cast(object, parent[existing])
                if isinstance(current, CommentedMap):
                    raise FileEditError(f"{dotted} holds keys; edit them one by one")
                parent[existing] = self._value(edit, current)
            case EditOperation.ADD:
                if existing is not None:
                    raise FileEditError(f"{dotted} is already in the file")
                parent[name] = self._value(edit, None)
            case EditOperation.REMOVE:
                if existing is None:
                    raise FileEditError(f"{dotted} is not in the file")
                del parent[existing]

    def _apply_reference(self, root: CommentedMap, edit: ReferenceEdit) -> None:
        found: object | None = self._find(root, _DEFAULTS_KEY)
        if found is None:
            if edit.operation is not ReferenceOperation.INCLUDE:
                raise FileEditError(f"The file has no defaults list to find {edit.group} in")
            # A new list ends with _self_, so that the file's own keys still come after the configs it refers to.
            # ruamel.yaml leaves insert untyped, so it is read through getattr.
            insert_key: Callable[[int, object, object], None] = getattr(root, "insert")
            insert_key(0, _DEFAULTS_KEY, CommentedSeq([CommentedMap([(edit.group, edit.option)]), _SELF]))
            return
        items: object = cast(object, root[found])
        if not isinstance(items, CommentedSeq):
            raise FileEditError("The defaults list of the file is not a list")
        index: int | None = self._reference_index(items, edit.group)
        match edit.operation:
            case ReferenceOperation.CHOOSE:
                if index is None:
                    raise FileEditError(f"{edit.group} is not in the defaults list")
                entry: CommentedMap = cast(CommentedMap, items[index])
                entry[next(iter(cast(Iterable[object], entry)))] = edit.option
            case ReferenceOperation.INCLUDE:
                if index is not None:
                    raise FileEditError(f"{edit.group} is already in the defaults list")
                plain: list[object] = list(cast(Iterable[object], items))
                position: int = plain.index(_SELF) if _SELF in plain else len(plain)
                insert_item: Callable[[int, object], None] = getattr(items, "insert")
                insert_item(position, CommentedMap([(edit.group, edit.option)]))
            case ReferenceOperation.EXCLUDE:
                if index is None:
                    raise FileEditError(f"{edit.group} is not in the defaults list")
                del items[index]

    @staticmethod
    def _reference_index(items: CommentedSeq, group: str) -> int | None:
        for index, item in enumerate(cast(Iterable[object], items)):
            if isinstance(item, CommentedMap) and len(item) == 1 and YamlContent._find(item, group) is not None:
                return index
        return None

    def _parent(self, root: CommentedMap, key: tuple[str, ...]) -> CommentedMap:
        node: CommentedMap = root
        for depth, name in enumerate(key[:-1]):
            found: object | None = self._find(node, name)
            if found is None:
                raise FileEditError(f"{'.'.join(key[: depth + 1])} is not in the file")
            child: object = cast(object, node[found])
            if not isinstance(child, CommentedMap):
                raise FileEditError(f"{'.'.join(key[: depth + 1])} does not hold keys")
            node = child
        return node

    @staticmethod
    def _find(mapping: CommentedMap, name: str) -> object | None:
        for key in cast(Iterable[object], mapping):
            if str(key) == name:
                return key
        return None

    def _value(self, edit: FileEdit, current: object) -> object:
        dotted: str = ".".join(edit.key)
        value: JsonValue = edit.value
        match edit.entry_type:
            case EntryType.MAPPING:
                return CommentedMap()
            case EntryType.INTEGER if isinstance(value, int) and not isinstance(value, bool):
                return value
            case EntryType.FLOAT if (
                isinstance(value, int | float) and not isinstance(value, bool) and math.isfinite(value)
            ):
                return float(value)
            case EntryType.BOOLEAN if isinstance(value, bool):
                return value
            case EntryType.STRING if isinstance(value, str):
                return value
            case EntryType.NULL:
                return None
            case EntryType.LIST if isinstance(value, list) and all(self._is_scalar(item) for item in value):
                items: CommentedSeq = CommentedSeq(value)
                # Keep a list written one item per line that way; write other lists inline, as [a, b].
                is_block: bool = isinstance(current, CommentedSeq) and self._format_of(current).flow_style() is False
                if not is_block:
                    self._format_of(items).set_flow_style()
                return items
            case _:
                type_name: str = "no type" if edit.entry_type is None else edit.entry_type.value
                raise FileEditError(f"The value of {dotted} is not a valid {type_name}: {value!r}")

    @staticmethod
    def _format_of(sequence: CommentedSeq) -> SequenceFormat:
        # ruamel.yaml leaves the format attribute untyped, so it is read through getattr.
        format_attribute: SequenceFormat = getattr(sequence, "fa")
        return format_attribute

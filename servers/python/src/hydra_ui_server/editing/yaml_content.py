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
from ruamel.yaml.error import CommentMark, YAMLError
from ruamel.yaml.tokens import CommentToken

from ..hydra_keys import DEFAULTS_KEY
from ..json_converter import JsonConverter
from ..json_value import JsonValue
from .collection_format import CollectionFormat
from .comment_markers import CommentMarkers
from .defaults_list import DefaultsList
from .edit_operation import EditOperation
from .entry_type import EntryType
from .file_edit import FileEdit
from .file_edit_error import FileEditError
from .line_merge import LineMerge
from .reference_edit import ReferenceEdit
from .yaml_stream import YamlStream

_DEFAULT_MAPPING_INDENT: int = 2
_DEFAULT_SEQUENCE_OFFSET: int = 2
_LINE_WIDTH: int = 4096


class YamlContent:
    """
    Keys and values of a YAML file as the browser edits them, and the text it has after edits.

    Edits keep the comments, the order of keys, the quoting and the indentation
    of the file, so that only the edited lines change. The defaults list is
    edited by reference, never as a key.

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
        # Write a mapping of one key inside an inline list as {a: 1} unless the file writes such mappings as a: 1.
        self._yaml.brace_single_entry_mapping_in_flow_sequence = not self._has_bare_entries(self._root)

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
            If the top of the file is not a mapping, an edit sets, adds or removes
            the ``defaults`` key, or an edit does not fit the file as the previous
            edits leave it.
        """
        if self._root is None:
            raise FileEditError("Only files whose top level is a mapping of keys can be edited")
        root: CommentedMap = self._load(self._text) or CommentedMap()
        markers: CommentMarkers = CommentMarkers()
        defaults: DefaultsList = DefaultsList(root, markers)
        for edit in edits:
            match edit:
                case FileEdit():
                    self._apply(root, edit, markers)
                case ReferenceEdit():
                    defaults.apply(edit)
        edited: str = self._dumped(root)
        merged: str = LineMerge().merged(self._text, self._dumped(self._root), edited)
        # The merge moves only lines ruamel.yaml wrote itself; should it ever change what the file holds, as inside a
        # block scalar ending in comment-like lines, the text ruamel.yaml wrote is used as it is.
        return markers.restored(merged if self._plain(merged) == self._plain(edited) else edited)

    def _dumped(self, root: CommentedMap) -> str:
        output: io.StringIO = io.StringIO()
        self._yaml.dump(root, output)
        return output.getvalue()

    def _plain(self, text: str) -> JsonValue:
        try:
            return self._converter.convert(self._yaml.load(text))
        except YAMLError:
            # A merge that is not YAML differs from the edited text, which always is.
            return None

    def _load(self, text: str) -> CommentedMap | None:
        try:
            data: object = self._yaml.load(text)
        except YAMLError as error:
            raise FileEditError(f"The file is not valid YAML: {error}") from error
        if data is None:
            return CommentedMap()
        return data if isinstance(data, CommentedMap) else None

    def _has_bare_entries(self, node: object) -> bool:
        # Whether an inline list of the file holds a mapping of one key written without braces, as in [a: 1].
        lines: list[str] = self._text.splitlines()
        stack: list[object] = [node]
        while stack:
            current: object = stack.pop()
            if isinstance(current, CommentedMap):
                stack.extend(cast(object, current[key]) for key in cast(Iterable[object], current))
            elif isinstance(current, CommentedSeq):
                items: list[object] = list(cast(Iterable[object], current))
                stack.extend(items)
                if self._format_of(current).flow_style() is not True:
                    continue
                for index, item in enumerate(items):
                    if isinstance(item, CommentedMap) and len(item) == 1:
                        line, column = self._position_of(current, index)
                        if line < len(lines) and lines[line][column : column + 1] != "{":
                            return True
        return False

    @staticmethod
    def _position_of(sequence: CommentedSeq, index: int) -> tuple[int, int]:
        # ruamel.yaml leaves the positions it read untyped, so they are read through getattr.
        positions: dict[int, list[int]] = getattr(getattr(sequence, "lc"), "data")
        line, column = positions[index]
        return line, column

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

    def _apply(self, root: CommentedMap, edit: FileEdit, markers: CommentMarkers) -> None:
        dotted: str = ".".join(edit.key)
        if edit.key[0] == DEFAULTS_KEY:
            raise FileEditError(f"{dotted} is the defaults list; choose, include or exclude its references instead")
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
                self._add(parent, edit, markers)
            case EditOperation.REMOVE:
                if existing is None:
                    raise FileEditError(f"{dotted} is not in the file")
                del parent[existing]

    def _add(self, parent: CommentedMap, edit: FileEdit, markers: CommentMarkers) -> None:
        name: str = edit.key[-1]
        value: object = self._value(edit, None)
        if edit.before is None:
            parent[name] = value
        else:
            sibling: object | None = self._find(parent, edit.before)
            if sibling is None:
                raise FileEditError(f"{'.'.join((*edit.key[:-1], edit.before))} is not in the file")
            # ruamel.yaml leaves insert and the comment calls untyped, so they are read through getattr.
            insert_key: Callable[[int, object, object], None] = getattr(parent, "insert")
            insert_key(list(cast(Iterable[object], parent)).index(sibling), name, value)
        markers.mark(parent, name, edit.leading_comments)
        if edit.comment is not None:
            # yaml_add_eol_comment takes the column of nearby comments; a token at column 0 is written one space after
            # the value plus the spaces it starts with, so it sets the spacing exactly.
            add_comment: Callable[[list[CommentToken | None], object], None] = getattr(parent, "_yaml_add_eol_comment")
            token: str = " " * (edit.comment_spacing - 1) + f"# {edit.comment}"
            add_comment([CommentToken(token, CommentMark(0)), None], name)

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
            case EntryType.OTHER:
                written: object = self._written(value)
                # Keep a collection written inline that way; write others one item per line.
                if isinstance(written, CommentedSeq | CommentedMap) and self._is_inline(current):
                    self._format_of(written).set_flow_style()
                return written
            case _:
                type_name: str = "no type" if edit.entry_type is None else edit.entry_type.value
                raise FileEditError(f"The value of {dotted} is not a valid {type_name}: {value!r}")

    def _written(self, value: JsonValue) -> object:
        match value:
            case dict():
                return CommentedMap((key, self._written(item)) for key, item in value.items())
            case list():
                return CommentedSeq(self._written(item) for item in value)
            case _:
                return value

    def _is_inline(self, current: object) -> bool:
        return isinstance(current, CommentedSeq | CommentedMap) and self._format_of(current).flow_style() is True

    @staticmethod
    def _format_of(collection: CommentedSeq | CommentedMap) -> CollectionFormat:
        # ruamel.yaml leaves the format attribute untyped, so it is read through getattr.
        format_attribute: CollectionFormat = getattr(collection, "fa")
        return format_attribute

"""Content of a YAML file, read and edited with its comments and layout kept."""

from __future__ import annotations

import hashlib
import io
from collections.abc import Iterable, Sequence
from typing import cast

import yaml
from ruamel.yaml import YAML
from ruamel.yaml.comments import CommentedMap, CommentedSeq
from ruamel.yaml.error import YAMLError

from ..content.json_converter import JsonConverter
from ..content.json_value import JsonValue
from .comment_placer import CommentPlacer
from .defaults_list import DefaultsList
from .entry_reader import EntryReader
from .error import FileEditError
from .file_entry import FileEntry
from .hydra_scalar_converter import HydraScalarConverter
from .indentation import Indentation
from .invalid_yaml_error import InvalidYamlError
from .key_change import FileEdit
from .keys import KeyEditor
from .line_merger import LineMerger
from .mapping_key_finder import MappingKeyFinder
from .node_attribute_reader import NodeAttributeReader
from .reference_change import ReferenceEdit
from .yaml_stream import YamlStream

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
    InvalidYamlError
        If the text is not YAML.
    """

    def __init__(self, text: str) -> None:
        self._text: str = text
        self._scalar_converter: HydraScalarConverter = HydraScalarConverter()
        self._reader: EntryReader = EntryReader()
        self._yaml: YamlStream = self._parser(Indentation.from_text(text))
        self._root: CommentedMap | None = self._load(text)
        # Write a mapping of one key inside an inline list as {a: 1} unless the file writes such mappings as a: 1.
        self._yaml.brace_single_entry_mapping_in_flow_sequence = not self._has_bare_entries(self._root)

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

    def entries(self) -> tuple[FileEntry, ...] | None:
        """
        Keys of the file, nested as written, with their values typed as Hydra reads them and how each is written.

        Returns
        -------
        tuple[FileEntry, ...] | None
            One entry per key; ``None`` if the top of the file is not a mapping,
            so it cannot be edited key by key. An empty file has no entries.
        """
        if self._root is None:
            return None
        # PyYAML has no check that does not raise, so whether the text loads is learned by loading it.
        try:
            read: object = self._scalar_converter.load(self._text)
        except yaml.YAMLError:
            # The values are then typed as ruamel.yaml reads them; composing the file reports the error.
            read = None
        return self._reader.entries(self._root, read, self._text)

    def shape(self) -> JsonValue:
        """
        Which keys and references the file holds, without their values.

        Returns
        -------
        JsonValue
            As :meth:`EntryReader.shape` gives it; ``None`` if the top of the file is not a mapping.
        """
        return None if self._root is None else self._reader.shape(self._root)

    def value_at(self, key: tuple[str, ...]) -> JsonValue:
        """
        Value of a key as written, interpolations unresolved.

        Parameters
        ----------
        key : tuple[str, ...]
            Keys from the top of the file to the key.

        Returns
        -------
        JsonValue
            The value as plain JSON; ``None`` if the file lacks the key.
        """
        node: object = self._root
        for name in key:
            if not isinstance(node, CommentedMap):
                return None
            found: object | None = MappingKeyFinder.find(node, name)
            if found is None:
                return None
            node = cast(object, node[found])
        return JsonConverter().convert(node)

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
        comment_placer: CommentPlacer = CommentPlacer()
        keys: KeyEditor = KeyEditor(root, comment_placer, self._scalar_converter)
        defaults: DefaultsList = DefaultsList(root, comment_placer, self._scalar_converter)
        for edit in edits:
            match edit:
                case FileEdit():
                    keys.apply(edit)
                case ReferenceEdit():
                    defaults.apply(edit)
        edited: str = self._dumped(root)
        merged: str = LineMerger().merged(self._text, self._dumped(self._root), edited)
        # The merge moves only lines ruamel.yaml wrote itself; should it ever change what the file holds, as inside a
        # block scalar ending in comment-like lines, the text ruamel.yaml wrote is used as it is.
        return comment_placer.restored(merged if self._plain(merged) == self._plain(edited) else edited)

    def _dumped(self, root: CommentedMap) -> str:
        output: io.StringIO = io.StringIO()
        self._yaml.dump(root, output)
        return output.getvalue()

    def _plain(self, text: str) -> JsonValue:
        # ruamel.yaml has no check that does not raise, so whether the text parses is learned by parsing it.
        try:
            return JsonConverter().convert(self._yaml.load(text))
        except YAMLError:
            # A merge that is not YAML differs from the edited text, which always is.
            return None

    def _load(self, text: str) -> CommentedMap | None:
        try:
            data: object = self._yaml.load(text)
        except YAMLError as error:
            raise InvalidYamlError(f"The file is not valid YAML: {error}") from error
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
                if not NodeAttributeReader.is_inline(current):
                    continue
                for index, item in enumerate(items):
                    position: tuple[int, int] | None = NodeAttributeReader.position_of(current, index)
                    if isinstance(item, CommentedMap) and len(item) == 1 and position is not None:
                        line, column = position
                        if line < len(lines) and lines[line][column : column + 1] != "{":
                            return True
        return False

    @staticmethod
    def _parser(indentation: Indentation) -> YamlStream:
        # Write nested keys and list items indented as the file already indents them.
        yaml_stream: YAML = YAML()
        yaml_stream.preserve_quotes = True
        yaml_stream.width = _LINE_WIDTH
        yaml_stream.indent(
            mapping=indentation.mapping,
            sequence=indentation.sequence_offset + 2,
            offset=indentation.sequence_offset,
        )
        return yaml_stream

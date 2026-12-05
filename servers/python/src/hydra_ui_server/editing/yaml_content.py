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
from .comment_markers import CommentMarkers
from .defaults_list import DefaultsList
from .entry_reader import EntryReader
from .file_edit import FileEdit
from .file_edit_error import FileEditError
from .hydra_scalars import HydraScalars
from .indentation import Indentation
from .key_editor import KeyEditor
from .line_merge import LineMerge
from .reference_edit import ReferenceEdit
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
    FileEditError
        If the text is not YAML.
    """

    def __init__(self, text: str) -> None:
        self._text: str = text
        self._scalars: HydraScalars = HydraScalars()
        self._reader: EntryReader = EntryReader()
        self._yaml: YamlStream = self._parser(Indentation.of(text))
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

    def entries(self) -> list[JsonValue] | None:
        """
        Keys of the file, nested as written, with their values typed as Hydra reads them.

        Returns
        -------
        list[JsonValue] | None
            One entry per key, as ``spec/config-protocol.md`` describes them;
            ``None`` if the top of the file is not a mapping, so it cannot be
            edited key by key. An empty file has no entries.
        """
        if self._root is None:
            return None
        try:
            read: object = self._scalars.load(self._text)
        except yaml.YAMLError:
            # The values are then typed as ruamel.yaml reads them; composing the file reports the error.
            read = None
        return self._reader.entries(self._root, read)

    def layout(self) -> JsonValue:
        """
        Which keys and references the file holds, without their values.

        Returns
        -------
        JsonValue
            As :meth:`EntryReader.layout` gives it; ``None`` if the top of the file is not a mapping.
        """
        return None if self._root is None else self._reader.layout(self._root)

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
        keys: KeyEditor = KeyEditor(root, markers, self._scalars)
        defaults: DefaultsList = DefaultsList(root, markers, self._scalars)
        for edit in edits:
            match edit:
                case FileEdit():
                    keys.apply(edit)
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
            return JsonConverter().convert(self._yaml.load(text))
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
                if KeyEditor.format_of(current).flow_style() is not True:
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

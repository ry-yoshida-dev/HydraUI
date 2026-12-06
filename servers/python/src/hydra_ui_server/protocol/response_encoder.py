"""Encoding of server messages."""

from __future__ import annotations

import json

from ..content.json_value import JsonValue
from ..editing.entry_kind import EntryKind
from ..editing.entry_layout import EntryLayout
from ..editing.file_entry import FileEntry
from ..editing.mapping_entry import MappingEntry
from ..editing.value_entry import ValueEntry
from .file_snapshot import FileSnapshot
from .response_type import ResponseType


class ResponseEncoder:
    """Writes the JSON text messages of ``spec/config-protocol.md``."""

    def composed(self, request_id: int | None, document: dict[str, JsonValue]) -> str:
        """
        Answer a compose request, or give a client that connects the initial config.

        Parameters
        ----------
        request_id : int | None
            Identifier of the request; ``None`` when a client connects.
        document : dict[str, JsonValue]
            Composed document.

        Returns
        -------
        str
            The message.
        """
        return self._message({"type": ResponseType.COMPOSED.value, "requestId": request_id, "document": document})

    def read_file(self, request_id: int, snapshot: FileSnapshot, doc: str | None) -> str:
        """
        Answer a read request with the file as it now is and its explanation.

        Parameters
        ----------
        request_id : int
            Identifier of the request.
        snapshot : FileSnapshot
            The file.
        doc : str | None
            Markdown explaining the file, or ``None`` if it has none.

        Returns
        -------
        str
            The message.
        """
        return self._message(self._file(request_id, snapshot) | {"doc": doc})

    def edited_file(self, request_id: int, snapshot: FileSnapshot) -> str:
        """
        Answer an edit request with the file as saved, leaving out its explanation, which edits do not change.

        Parameters
        ----------
        request_id : int
            Identifier of the request.
        snapshot : FileSnapshot
            The file.

        Returns
        -------
        str
            The message.
        """
        return self._message(self._file(request_id, snapshot))

    def _file(self, request_id: int, snapshot: FileSnapshot) -> dict[str, JsonValue]:
        return {
            "type": ResponseType.FILE.value,
            "requestId": request_id,
            "path": snapshot.path,
            "text": snapshot.text,
            "revision": snapshot.revision,
            "entries": None if snapshot.entries is None else self._entries(snapshot.entries),
            "editScope": snapshot.edit_scope.value,
        }

    def changed(self, paths: tuple[str, ...]) -> str:
        """
        Announce YAML files added, removed or changed on disk since the client last heard of them.

        Parameters
        ----------
        paths : tuple[str, ...]
            Paths relative to the config directory.

        Returns
        -------
        str
            The message.
        """
        return self._message({"type": ResponseType.CHANGED.value, "requestId": None, "paths": list(paths)})

    def compose_failed(self, message: str) -> str:
        """
        Tell a client that connects why the files do not compose, in place of the composed config.

        Parameters
        ----------
        message : str
            Reason shown to the user.

        Returns
        -------
        str
            The message.
        """
        return self._message({"type": ResponseType.COMPOSE_FAILED.value, "message": message})

    def failed(self, request_id: int | None, message: str) -> str:
        """
        Answer a request that could not be served.

        Parameters
        ----------
        request_id : int | None
            Identifier of the request; ``None`` when the message could not be read
            or names no valid request.
        message : str
            Reason shown to the user.

        Returns
        -------
        str
            The message.
        """
        return self._message({"type": ResponseType.FAILED.value, "requestId": request_id, "message": message})

    def _entries(self, entries: tuple[FileEntry, ...]) -> list[JsonValue]:
        return [self._entry(entry) for entry in entries]

    def _entry(self, entry: FileEntry) -> JsonValue:
        body: dict[str, JsonValue]
        match entry:
            case MappingEntry():
                body = {
                    "key": entry.key,
                    "kind": EntryKind.MAPPING.value,
                    "comment": entry.comment,
                    "entries": self._entries(entry.entries),
                }
            case ValueEntry():
                body = {
                    "key": entry.key,
                    "kind": EntryKind.VALUE.value,
                    "type": entry.entry_type.value,
                    "value": entry.value,
                    "comment": entry.comment,
                }
        if entry.layout is not None:
            body["layout"] = self._layout(entry.layout)
        return body

    @staticmethod
    def _layout(layout: EntryLayout) -> JsonValue:
        body: dict[str, JsonValue] = {
            "leadingComments": list(layout.leading_comments.lines),
            "commentSpacing": layout.comment_spacing,
        }
        if layout.item_leading_comments:
            body["itemLeadingComments"] = [
                {"identity": identity, "leadingComments": list(comments.lines)}
                for identity, comments in layout.item_leading_comments.items()
            ]
        return body

    @staticmethod
    def _message(body: dict[str, JsonValue]) -> str:
        return json.dumps(body, ensure_ascii=False, allow_nan=False)

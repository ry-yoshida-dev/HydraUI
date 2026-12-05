"""Encoding of server messages."""

from __future__ import annotations

import json

from ..content.json_value import JsonValue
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

    def file(self, request_id: int, snapshot: FileSnapshot) -> str:
        """
        Answer a read or edit request with the file as it now is.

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
        body: dict[str, JsonValue] = {
            "type": ResponseType.FILE.value,
            "requestId": request_id,
            "path": snapshot.path,
            "text": snapshot.text,
            "revision": snapshot.revision,
            "entries": snapshot.entries,
            "editScope": snapshot.edit_scope.value,
        }
        if snapshot.is_doc_included:
            body["doc"] = snapshot.doc
        return self._message(body)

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

    def failed(self, request_id: int | None, message: str) -> str:
        """
        Answer a request that could not be served.

        Parameters
        ----------
        request_id : int | None
            Identifier of the request; ``None`` when the message could not be decoded.
        message : str
            Reason shown to the user.

        Returns
        -------
        str
            The message.
        """
        return self._message({"type": ResponseType.FAILED.value, "requestId": request_id, "message": message})

    @staticmethod
    def _message(body: dict[str, JsonValue]) -> str:
        return json.dumps(body, ensure_ascii=False, allow_nan=False)

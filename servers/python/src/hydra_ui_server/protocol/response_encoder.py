"""Encoding of server messages."""

from __future__ import annotations

import json

from ..editing.edit_scope import EditScope
from ..json_value import JsonValue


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
        return self._message({"type": "composed", "requestId": request_id, "document": document})

    def file(
        self,
        request_id: int,
        path: str,
        text: str,
        revision: str,
        entries: list[JsonValue] | None,
        edit_scope: EditScope,
        doc: str | None,
    ) -> str:
        """
        Answer a read or edit request with the file as it now is.

        Parameters
        ----------
        request_id : int
            Identifier of the request.
        path : str
            Path of the file.
        text : str
            The file's text.
        revision : str
            Fingerprint of the text, to send back with edits.
        entries : list[JsonValue] | None
            Keys of the file, or ``None`` if it cannot be edited key by key.
        edit_scope : EditScope
            Edits the server accepts of the file.
        doc : str | None
            Markdown explaining the file, or ``None`` if it has none.

        Returns
        -------
        str
            The message.
        """
        return self._message(
            {
                "type": "file",
                "requestId": request_id,
                "path": path,
                "text": text,
                "revision": revision,
                "entries": entries,
                "editScope": edit_scope.value,
                "doc": doc,
            }
        )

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
        return self._message({"type": "changed", "requestId": None, "paths": list(paths)})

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
        return self._message({"type": "failed", "requestId": request_id, "message": message})

    @staticmethod
    def _message(body: dict[str, JsonValue]) -> str:
        return json.dumps(body, ensure_ascii=False, allow_nan=False)

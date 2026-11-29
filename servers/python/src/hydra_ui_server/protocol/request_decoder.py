"""Decoding of client messages."""

from __future__ import annotations

import json
import math
from typing import cast

from ..composition.config_selection import ConfigSelection
from ..editing.edit_operation import EditOperation
from ..editing.entry_type import EntryType
from ..editing.file_edit import FileEdit
from ..json_value import JsonValue
from .client_request import ClientRequest
from .edit_request import EditRequest
from .file_request import FileRequest
from .message_type import MessageType
from .protocol_error import ProtocolError
from .request_kind import RequestKind


class RequestDecoder:
    """Parses the JSON text messages of ``spec/config-protocol.md`` into requests."""

    def decode(self, message: str) -> ClientRequest | FileRequest | EditRequest:
        """
        Decode one message.

        Parameters
        ----------
        message : str
            JSON text received from the client.

        Returns
        -------
        ClientRequest | FileRequest | EditRequest
            A request to compose or apply a selection, to read a file, or to edit one.

        Raises
        ------
        ProtocolError
            If the message is not valid JSON or does not have the expected shape.
        """
        try:
            parsed: object = json.loads(message)
        except json.JSONDecodeError as error:
            raise ProtocolError(f"Messages must be JSON: {error}") from error
        body: dict[str, object] = self._object(parsed, "message")
        type_name: object = body.get("type")
        types: dict[str, MessageType] = {message_type.value: message_type for message_type in MessageType}
        if not isinstance(type_name, str) or type_name not in types:
            raise ProtocolError(f"type must be one of {sorted(types)}, given: {type_name!r}")
        request_id: object = body.get("requestId")
        if not isinstance(request_id, int) or isinstance(request_id, bool):
            raise ProtocolError(f"requestId must be an integer, given: {request_id!r}")
        match types[type_name]:
            case MessageType.COMPOSE:
                return ClientRequest(request_id, RequestKind.COMPOSE, self._selection(body.get("selection")))
            case MessageType.APPLY:
                return ClientRequest(request_id, RequestKind.APPLY, self._selection(body.get("selection")))
            case MessageType.READ:
                return FileRequest(request_id=request_id, path=self._text(body.get("path"), "path"))
            case MessageType.EDIT:
                return self._edit_request(request_id, body)

    def _edit_request(self, request_id: int, body: dict[str, object]) -> EditRequest:
        edits: object = body.get("edits")
        if not isinstance(edits, list):
            raise ProtocolError("edits must be an array")
        return EditRequest(
            request_id=request_id,
            path=self._text(body.get("path"), "path"),
            revision=self._text(body.get("revision"), "revision"),
            edits=tuple(self._edit(item, f"edits[{index}]") for index, item in enumerate(cast(list[object], edits))),
        )

    def _selection(self, value: object) -> ConfigSelection:
        body: dict[str, object] = self._object(value, "selection")
        groups: dict[str, str | None] = {}
        for path, option in self._object(body.get("groups", {}), "selection.groups").items():
            if option is not None and not isinstance(option, str):
                raise ProtocolError(f"The option of group {path} must be a string or null, given: {option!r}")
            groups[path] = option
        values: dict[str, JsonValue] = {
            path: self._json(item, path)
            for path, item in self._object(body.get("values", {}), "selection.values").items()
        }
        return ConfigSelection(groups=groups, values=values)

    def _edit(self, value: object, name: str) -> FileEdit:
        body: dict[str, object] = self._object(value, name)
        operations: dict[str, EditOperation] = {operation.value: operation for operation in EditOperation}
        types: dict[str, EntryType] = {entry_type.value: entry_type for entry_type in EntryType}
        operation: object = body.get("op")
        if not isinstance(operation, str) or operation not in operations:
            raise ProtocolError(f"{name}.op must be one of {sorted(operations)}, given: {operation!r}")
        key: object = body.get("key")
        if not isinstance(key, list) or not all(isinstance(part, str) for part in cast(list[object], key)):
            raise ProtocolError(f"{name}.key must be an array of strings")
        type_name: object = body.get("type")
        if type_name is not None and (not isinstance(type_name, str) or type_name not in types):
            raise ProtocolError(f"{name}.type must be one of {sorted(types)}, given: {type_name!r}")
        try:
            return FileEdit(
                operation=operations[operation],
                key=tuple(cast(list[str], key)),
                entry_type=None if type_name is None else types[type_name],
                value=self._json(body.get("value"), name),
            )
        except ValueError as error:
            raise ProtocolError(f"{name}: {error}") from error

    @staticmethod
    def _text(value: object, name: str) -> str:
        if not isinstance(value, str) or not value:
            raise ProtocolError(f"{name} must be a non-empty string, given: {value!r}")
        return value

    @staticmethod
    def _object(value: object, name: str) -> dict[str, object]:
        if not isinstance(value, dict):
            raise ProtocolError(f"{name} must be an object")
        return cast(dict[str, object], value)

    def _json(self, value: object, path: str) -> JsonValue:
        match value:
            case float() if not math.isfinite(value):
                raise ProtocolError(f"The value of {path} must be finite")
            case None | bool() | int() | float() | str():
                return value
            case list():
                return [self._json(item, path) for item in cast(list[object], value)]
            case dict():
                return {key: self._json(item, path) for key, item in cast(dict[str, object], value).items()}
            case _:
                raise ProtocolError(f"The value of {path} is not JSON")

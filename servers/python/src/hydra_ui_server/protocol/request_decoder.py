"""Decoding of client messages."""

from __future__ import annotations

import json
import math
from typing import cast

from ..composition.config_selection import ConfigSelection
from ..editing.edit_operation import EditOperation
from ..editing.entry_type import EntryType
from ..editing.file_edit import FileEdit
from ..editing.leading_comments import LeadingComments
from ..editing.reference_edit import ReferenceEdit
from ..editing.reference_operation import ReferenceOperation
from ..json_value import JsonValue
from .compose_request import ComposeRequest
from .edit_request import EditRequest
from .file_request import FileRequest
from .message_type import MessageType
from .protocol_error import ProtocolError


class RequestDecoder:
    """Parses the JSON text messages of ``spec/config-protocol.md`` into requests."""

    def decode(self, message: str) -> ComposeRequest | FileRequest | EditRequest:
        """
        Decode one message.

        Parameters
        ----------
        message : str
            JSON text received from the client.

        Returns
        -------
        ComposeRequest | FileRequest | EditRequest
            A request to compose a selection, to read a file, or to edit one.

        Raises
        ------
        ProtocolError
            If the message is not valid JSON or does not have the expected shape;
            it carries the request's identifier when the message names a valid one.
        """
        try:
            parsed: object = json.loads(message)
        except json.JSONDecodeError as error:
            raise ProtocolError(f"Messages must be JSON: {error}") from error
        except RecursionError as error:
            raise ProtocolError("Messages must not nest this deep") from error
        body: dict[str, object] = self._object(parsed, "message")
        request_id: object = body.get("requestId")
        if not isinstance(request_id, int) or isinstance(request_id, bool):
            raise ProtocolError(f"requestId must be an integer, given: {request_id!r}")
        try:
            return self._request(request_id, body)
        except ProtocolError as error:
            raise ProtocolError(str(error), request_id) from error
        except RecursionError as error:
            raise ProtocolError("Messages must not nest this deep", request_id) from error

    def _request(self, request_id: int, body: dict[str, object]) -> ComposeRequest | FileRequest | EditRequest:
        type_name: object = body.get("type")
        types: dict[str, MessageType] = {message_type.value: message_type for message_type in MessageType}
        if not isinstance(type_name, str) or type_name not in types:
            raise ProtocolError(f"type must be one of {sorted(types)}, given: {type_name!r}")
        match types[type_name]:
            case MessageType.COMPOSE:
                return ComposeRequest(request_id, self._selection(body.get("selection")))
            case MessageType.READ:
                return FileRequest(request_id=request_id, path=self._text(body.get("path"), "path"))
            case MessageType.EDIT:
                return self._edit_request(request_id, body)

    def _edit_request(self, request_id: int, body: dict[str, object]) -> EditRequest:
        edits: object = body.get("edits")
        if not isinstance(edits, list) or not edits:
            raise ProtocolError("edits must be a non-empty array")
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

    def _edit(self, value: object, name: str) -> FileEdit | ReferenceEdit:
        body: dict[str, object] = self._object(value, name)
        operations: dict[str, EditOperation] = {operation.value: operation for operation in EditOperation}
        reference_operations: dict[str, ReferenceOperation] = {
            operation.value: operation for operation in ReferenceOperation
        }
        types: dict[str, EntryType] = {entry_type.value: entry_type for entry_type in EntryType}
        operation: object = body.get("op")
        if isinstance(operation, str) and operation in reference_operations:
            return self._reference_edit(reference_operations[operation], body, name)
        if not isinstance(operation, str) or operation not in operations:
            names: list[str] = sorted([*operations, *reference_operations])
            raise ProtocolError(f"{name}.op must be one of {names}, given: {operation!r}")
        key: object = body.get("key")
        if not isinstance(key, list) or not all(isinstance(part, str) for part in cast(list[object], key)):
            raise ProtocolError(f"{name}.key must be an array of strings")
        type_name: object = body.get("type")
        if type_name is not None and (not isinstance(type_name, str) or type_name not in types):
            raise ProtocolError(f"{name}.type must be one of {sorted(types)}, given: {type_name!r}")
        comment: str | None = self._optional_text(body.get("comment"), f"{name}.comment")
        try:
            return FileEdit(
                operation=operations[operation],
                key=tuple(cast(list[str], key)),
                entry_type=None if type_name is None else types[type_name],
                value=self._json(body.get("value"), name),
                before=self._optional_text(body.get("before"), f"{name}.before"),
                comment=comment,
                comment_spacing=self._comment_spacing(body.get("commentSpacing"), comment, name),
                leading_comments=self._leading_comments(body.get("leadingComments"), name),
            )
        except ValueError as error:
            raise ProtocolError(f"{name}: {error}") from error

    def _reference_edit(self, operation: ReferenceOperation, body: dict[str, object], name: str) -> ReferenceEdit:
        try:
            return ReferenceEdit(
                operation=operation,
                group=self._text(body.get("group"), f"{name}.group"),
                option=self._optional_text(body.get("option"), f"{name}.option"),
                key=self._optional_text(body.get("key"), f"{name}.key"),
                before=self._optional_text(body.get("before"), f"{name}.before"),
                after=self._optional_text(body.get("after"), f"{name}.after"),
                leading_comments=self._leading_comments(body.get("leadingComments"), name),
            )
        except ValueError as error:
            raise ProtocolError(f"{name}: {error}") from error

    @staticmethod
    def _text(value: object, name: str) -> str:
        if not isinstance(value, str) or not value:
            raise ProtocolError(f"{name} must be a non-empty string, given: {value!r}")
        return value

    @staticmethod
    def _comment_spacing(value: object, comment: str | None, name: str) -> int:
        if value is None:
            # The spacing an addition takes when the message names none.
            default: int = FileEdit.comment_spacing
            return default
        if comment is None:
            raise ProtocolError(f"{name}.commentSpacing needs a comment")
        if not isinstance(value, int) or isinstance(value, bool):
            raise ProtocolError(f"{name}.commentSpacing must be an integer, given: {value!r}")
        return value

    @staticmethod
    def _leading_comments(value: object, name: str) -> LeadingComments:
        if value is None:
            return LeadingComments()
        if not isinstance(value, list) or not all(isinstance(line, str) for line in cast(list[object], value)):
            raise ProtocolError(f"{name}.leadingComments must be an array of strings")
        return LeadingComments(tuple(cast(list[str], value)))

    @staticmethod
    def _optional_text(value: object, name: str) -> str | None:
        if value is not None and not isinstance(value, str):
            raise ProtocolError(f"{name} must be a string, given: {value!r}")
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

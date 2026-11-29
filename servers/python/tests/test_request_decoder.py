import pytest

from hydra_ui_server import (
    ComposeRequest,
    ConfigSelection,
    EditOperation,
    EditRequest,
    EntryType,
    FileEdit,
    FileRequest,
    ProtocolError,
    ReferenceEdit,
    ReferenceOperation,
    RequestDecoder,
)

DECODER: RequestDecoder = RequestDecoder()


def test_requests_decode_into_selections() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "compose", "requestId": 7, "selection": {"groups": {"model": "vit", "optimizer": null},'
        + ' "values": {"model.dropout": 0.2, "trainer.devices": [0, 1]}}}'
    )
    assert request == ComposeRequest(
        request_id=7,
        selection=ConfigSelection(
            groups={"model": "vit", "optimizer": None}, values={"model.dropout": 0.2, "trainer.devices": [0, 1]}
        ),
    )


def test_groups_and_values_may_be_omitted() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "compose", "requestId": 1, "selection": {}}'
    )
    assert isinstance(request, ComposeRequest)
    assert request.selection == ConfigSelection()


def test_read_requests_name_a_file() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "read", "requestId": 4, "path": "model/vit.yaml"}'
    )
    assert request == FileRequest(request_id=4, path="model/vit.yaml")


def test_edit_requests_list_their_edits() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "edit", "requestId": 9, "path": "model/vit.yaml", "revision": "abc", "edits": ['
        + '{"op": "set", "key": ["model", "depth"], "type": "integer", "value": 12},'
        + '{"op": "add", "key": ["extra"], "type": "mapping"},'
        + '{"op": "remove", "key": ["old"]},'
        + '{"op": "choose", "group": "sink@output", "option": "video"},'
        + '{"op": "include", "group": "tracker", "option": "bytetrack"},'
        + '{"op": "exclude", "group": "source"}]}'
    )
    assert request == EditRequest(
        request_id=9,
        path="model/vit.yaml",
        revision="abc",
        edits=(
            FileEdit(EditOperation.SET, ("model", "depth"), EntryType.INTEGER, 12),
            FileEdit(EditOperation.ADD, ("extra",), EntryType.MAPPING),
            FileEdit(EditOperation.REMOVE, ("old",)),
            ReferenceEdit(ReferenceOperation.CHOOSE, "sink@output", "video"),
            ReferenceEdit(ReferenceOperation.INCLUDE, "tracker", "bytetrack"),
            ReferenceEdit(ReferenceOperation.EXCLUDE, "source"),
        ),
    )


@pytest.mark.parametrize(
    "message",
    [
        "not json",
        "[]",
        '{"type": "launch", "requestId": 1, "selection": {}}',
        '{"type": "compose", "requestId": "1", "selection": {}}',
        '{"type": "compose", "requestId": true, "selection": {}}',
        '{"type": "compose", "requestId": 1}',
        '{"type": "compose", "requestId": 1, "selection": {"groups": {"model": 3}}}',
        '{"type": "compose", "requestId": 1, "selection": {"values": {"a": NaN}}}',
        '{"type": "read", "requestId": 1}',
        '{"type": "read", "requestId": 1, "path": ""}',
        '{"type": "read", "requestId": 1, "path": 3}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "edits": []}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r"}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": '
        + '[{"op": "choose", "group": "a"}]}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": '
        + '[{"op": "include", "option": "b"}]}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": [{"op": "move", "key": ["a"]}]}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": [{"op": "remove", "key": "a"}]}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": [{"op": "set", "key": ["a"]}]}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": '
        + '[{"op": "add", "key": [], "type": "null"}]}',
    ],
)
def test_malformed_messages_are_rejected(message: str) -> None:
    with pytest.raises(ProtocolError):
        DECODER.decode(message)

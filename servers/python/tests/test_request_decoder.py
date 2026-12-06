import pytest

from hydra_ui_server.editing import (
    EditOperation,
    EntryType,
    FileEdit,
    LeadingComments,
    ReferenceEdit,
    ReferenceOperation,
)
from hydra_ui_server.protocol import ComposeRequest, EditRequest, FileRequest, ProtocolError, RequestDecoder

DECODER: RequestDecoder = RequestDecoder()


def test_compose_requests_carry_only_their_id() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode('{"type": "compose", "requestId": 7}')
    assert request == ComposeRequest(request_id=7)


def test_removals_and_exclusions_ignore_what_they_do_not_use() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "edit", "requestId": 2, "path": "a.yaml", "revision": "r", "edits": ['
        + '{"op": "remove", "key": ["a"], "type": "nonsense", "value": {"b": 1}},'
        + '{"op": "exclude", "group": "db", "option": 3}]}'
    )
    assert isinstance(request, EditRequest)
    assert request.edits == (
        FileEdit(EditOperation.REMOVE, ("a",)),
        ReferenceEdit(ReferenceOperation.EXCLUDE, "db"),
    )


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
        '{"type": "launch", "requestId": 1}',
        '{"type": "compose", "requestId": "1"}',
        '{"type": "compose", "requestId": true}',
        '{"type": "compose"}',
        '{"type": "read", "requestId": 1}',
        '{"type": "read", "requestId": 1, "path": ""}',
        '{"type": "read", "requestId": 1, "path": 3}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "edits": []}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r"}',
        '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": []}',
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


def test_errors_carry_the_request_id_when_it_is_valid() -> None:
    with pytest.raises(ProtocolError) as named:
        DECODER.decode('{"type": "edit", "requestId": 8, "path": "a.yaml", "revision": "r", "edits": []}')
    assert named.value.request_id == 8
    with pytest.raises(ProtocolError) as unknown_type:
        DECODER.decode('{"type": "apply", "requestId": 4}')
    assert unknown_type.value.request_id == 4
    with pytest.raises(ProtocolError) as unnamed:
        DECODER.decode('{"type": "compose", "requestId": "8"}')
    assert unnamed.value.request_id is None


def test_numbers_too_long_to_read_are_rejected() -> None:
    with pytest.raises(ProtocolError, match="JSON") as raised:
        DECODER.decode('{"type": "compose", "requestId": ' + "1" * 5000 + "}")
    assert raised.value.request_id is None


def test_additions_cannot_go_after_a_key() -> None:
    with pytest.raises(ProtocolError, match="after is only for include") as raised:
        DECODER.decode(
            '{"type": "edit", "requestId": 2, "path": "a.yaml", "revision": "r", "edits": '
            + '[{"op": "add", "key": ["a"], "type": "null", "after": "b"}]}'
        )
    assert raised.value.request_id == 2


def test_comment_spacing_is_bounded() -> None:
    with pytest.raises(ProtocolError, match="between 1 and 200"):
        DECODER.decode(
            '{"type": "edit", "requestId": 2, "path": "a.yaml", "revision": "r", "edits": '
            + '[{"op": "add", "key": ["a"], "type": "null", "comment": "c", "commentSpacing": 1000000000}]}'
        )


def test_deeply_nested_messages_are_rejected() -> None:
    # Python before 3.14 fails to parse such a message; 3.14 parses it, and decoding the value fails instead.
    nested: str = "[" * 100_000 + "]" * 100_000
    with pytest.raises(ProtocolError):
        DECODER.decode(nested)
    with pytest.raises(ProtocolError, match="nest"):
        DECODER.decode(
            '{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": '
            + f'[{{"op": "set", "key": ["a"], "type": "other", "value": {nested}}}]}}'
        )


def test_additions_and_inclusions_may_name_where_they_go() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "edit", "requestId": 3, "path": "a.yaml", "revision": "r", "edits": ['
        + '{"op": "add", "key": ["aug"], "type": "other", "value": {"flip": [true]}, "before": "seed",'
        + ' "comment": "restored"},'
        + '{"op": "set", "key": ["sizes"], "type": "other", "value": [{"a": 1}]},'
        + '{"op": "include", "group": "db", "option": "mysql", "key": "optional db", "before": "_self_"}]}'
    )
    assert isinstance(request, EditRequest)
    assert request.edits == (
        FileEdit(EditOperation.ADD, ("aug",), EntryType.OTHER, {"flip": [True]}, before="seed", comment="restored"),
        FileEdit(EditOperation.SET, ("sizes",), EntryType.OTHER, [{"a": 1}]),
        ReferenceEdit(ReferenceOperation.INCLUDE, "db", "mysql", key="optional db", before="_self_"),
    )


@pytest.mark.parametrize(
    "edit",
    [
        '{"op": "add", "key": ["a"], "type": "null", "before": 3}',
        '{"op": "add", "key": ["a"], "type": "null", "comment": false}',
        '{"op": "set", "key": ["a"], "type": "null", "before": "b"}',
        '{"op": "include", "group": "db", "option": "mysql", "key": "optional other"}',
        '{"op": "include", "group": "db", "option": "mysql", "before": 1}',
        '{"op": "exclude", "group": "db", "before": "_self_"}',
    ],
)
def test_misplaced_or_mistyped_positions_are_rejected(edit: str) -> None:
    with pytest.raises(ProtocolError):
        DECODER.decode(f'{{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": [{edit}]}}')


def test_additions_and_inclusions_may_carry_their_comments() -> None:
    request: ComposeRequest | FileRequest | EditRequest = DECODER.decode(
        '{"type": "edit", "requestId": 3, "path": "a.yaml", "revision": "r", "edits": ['
        + '{"op": "add", "key": ["seed"], "type": "integer", "value": 7, "comment": "fixed", "commentSpacing": 3,'
        + ' "leadingComments": ["# Seed", "#raw"]},'
        + '{"op": "add", "key": ["note"], "type": "null"},'
        + '{"op": "include", "group": "db", "option": "mysql", "after": "_self_", "leadingComments": ["# db"]}]}'
    )
    assert isinstance(request, EditRequest)
    assert request.edits == (
        FileEdit(
            EditOperation.ADD,
            ("seed",),
            EntryType.INTEGER,
            7,
            comment="fixed",
            comment_spacing=3,
            leading_comments=LeadingComments(("# Seed", "#raw")),
        ),
        FileEdit(EditOperation.ADD, ("note",), EntryType.NULL),
        ReferenceEdit(
            ReferenceOperation.INCLUDE, "db", "mysql", after="_self_", leading_comments=LeadingComments(("# db",))
        ),
    )


@pytest.mark.parametrize(
    "edit",
    [
        '{"op": "add", "key": ["a"], "type": "null", "commentSpacing": 2}',
        '{"op": "add", "key": ["a"], "type": "null", "comment": "c", "commentSpacing": 0}',
        '{"op": "add", "key": ["a"], "type": "null", "comment": "c", "commentSpacing": "2"}',
        '{"op": "add", "key": ["a"], "type": "null", "leadingComments": "# a"}',
        '{"op": "add", "key": ["a"], "type": "null", "leadingComments": ["no hash"]}',
        '{"op": "remove", "key": ["a"], "leadingComments": ["# a"]}',
        '{"op": "include", "group": "db", "option": "mysql", "before": "_self_", "after": "model"}',
        '{"op": "include", "group": "db", "option": "mysql", "after": 3}',
        '{"op": "choose", "group": "db", "option": "mysql", "after": "_self_"}',
    ],
)
def test_misplaced_or_mistyped_comments_are_rejected(edit: str) -> None:
    with pytest.raises(ProtocolError):
        DECODER.decode(f'{{"type": "edit", "requestId": 1, "path": "a.yaml", "revision": "r", "edits": [{edit}]}}')

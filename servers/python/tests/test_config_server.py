import asyncio
import json
import shutil
import threading
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import cast

import pytest
from websockets.asyncio.client import ClientConnection, connect
from websockets.exceptions import InvalidStatus
from websockets.typing import Origin

from hydra_ui_server import ConfigServer
from hydra_ui_server.content import JsonValue
from hydra_ui_server.directory import DirectoryFiles, FileChangeWatcher
from hydra_ui_server.document import DocumentEncoder
from hydra_ui_server.editing import EditScope, YamlContent
from hydra_ui_server.protocol import RequestDecoder

CONFIG_DIR: Path = Path(__file__).parent / "conf"


@asynccontextmanager
async def running(config_server: ConfigServer) -> AsyncGenerator[str]:
    async with config_server.start() as server:
        yield config_server.client_url(server)


async def receive(connection: ClientConnection) -> dict[str, JsonValue]:
    message: str | bytes = await asyncio.wait_for(connection.recv(), timeout=5)
    assert isinstance(message, str)
    body: object = json.loads(message)
    assert isinstance(body, dict)
    return cast(dict[str, JsonValue], body)


def selected_model(body: dict[str, JsonValue]) -> JsonValue:
    document: JsonValue = body["document"]
    assert isinstance(document, dict)
    groups: JsonValue = document["groups"]
    assert isinstance(groups, list)
    return next(group["selected"] for group in groups if isinstance(group, dict) and group["path"] == "model")


def request(kind: str, request_id: int) -> str:
    return json.dumps({"type": kind, "requestId": request_id})


def test_clients_receive_the_composed_config_on_connect() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            greeting: dict[str, JsonValue] = await receive(client)
            assert greeting["type"] == "composed"
            assert greeting["requestId"] is None
            assert selected_model(greeting) == "resnet"

    asyncio.run(scenario())


def test_compose_answers_only_the_requester() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as editor, connect(url) as viewer:
            await receive(editor)
            await receive(viewer)
            await editor.send(request("compose", 3))
            answer: dict[str, JsonValue] = await receive(editor)
            assert answer["type"] == "composed"
            assert answer["requestId"] == 3
            assert selected_model(answer) == "resnet"
            with pytest.raises(TimeoutError):
                await asyncio.wait_for(viewer.recv(), timeout=0.2)

    asyncio.run(scenario())


def test_unknown_request_types_are_refused() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            for request_id, kind in enumerate(("apply", "Compose", ""), start=4):
                await client.send(request(kind, request_id))
                answer: dict[str, JsonValue] = await receive(client)
                assert answer["type"] == "failed"
                assert answer["requestId"] == request_id

    asyncio.run(scenario())


def test_messages_the_server_cannot_read_are_answered_without_a_request(monkeypatch: pytest.MonkeyPatch) -> None:
    def broken(decoder: RequestDecoder, message: str) -> object:
        raise RuntimeError("broken decoder")

    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            # json reads integers this long with a ValueError rather than a JSONDecodeError.
            await client.send('{"type": "compose", "requestId": ' + "1" * 5000 + "}")
            too_long: dict[str, JsonValue] = await receive(client)
            assert too_long["type"] == "failed"
            assert too_long["requestId"] is None
            await client.send(b"binary")
            assert (await receive(client))["requestId"] is None
            monkeypatch.setattr(RequestDecoder, "decode", broken)
            await client.send(request("compose", 1))
            unreadable: dict[str, JsonValue] = await receive(client)
            assert unreadable == {
                "type": "failed",
                "requestId": None,
                "message": "The server could not read this request; its log tells why",
            }

    asyncio.run(scenario())


def test_a_client_connecting_while_the_files_do_not_compose_is_told_why(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        config_server = ConfigServer(config_dir, "config", port=0)
        (config_dir / "model" / "resnet.yaml").write_text("name: [resnet\n", encoding="utf-8")
        async with running(config_server) as url, connect(url) as client:
            greeting: dict[str, JsonValue] = await receive(client)
            assert greeting["type"] == "composeFailed"
            assert "requestId" not in greeting
            assert "flow sequence" in str(greeting["message"])

    asyncio.run(scenario())


def test_failures_are_answered_with_the_reason(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        config_server = ConfigServer(config_dir, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            (config_dir / "model" / "resnet.yaml").write_text("name: [resnet\n", encoding="utf-8")
            await client.send(request("compose", 5))
            malformed_yaml: dict[str, JsonValue] = await receive(client)
            assert malformed_yaml["type"] == "failed"
            assert malformed_yaml["requestId"] == 5
            assert "flow sequence" in str(malformed_yaml["message"])
            await client.send("{")
            malformed: dict[str, JsonValue] = await receive(client)
            assert malformed["type"] == "failed"
            assert malformed["requestId"] is None

    asyncio.run(scenario())


def test_pages_from_other_sites_are_refused() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url:
            async with connect(url, origin=Origin("http://localhost:5173")) as client:
                await receive(client)
            with pytest.raises(InvalidStatus):
                async with connect(url, origin=Origin("https://example.com")):
                    pass

    asyncio.run(scenario())


def test_clients_without_the_token_are_refused() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0, access_token="secret")
        async with config_server.start() as server:
            base: str = f"ws://localhost:{ConfigServer.port_of(server)}/"
            assert config_server.client_url(server) == base + "?token=secret"
            for refused in (base, base + "?token=wrong", base + "?token=secret&token=secret"):
                with pytest.raises(InvalidStatus) as raised:
                    async with connect(refused):
                        pass
                assert raised.value.response.status_code == 401
            async with connect(base + "?token=secret") as client:
                assert (await receive(client))["type"] == "composed"

    asyncio.run(scenario())


def test_a_token_is_generated_when_none_is_given() -> None:
    first: ConfigServer = ConfigServer(CONFIG_DIR, "config", port=0)
    second: ConfigServer = ConfigServer(CONFIG_DIR, "config", port=0)
    assert len(first.access_token) >= 32
    assert first.access_token != second.access_token
    with pytest.raises(ValueError, match="token"):
        ConfigServer(CONFIG_DIR, "config", port=0, access_token="")


def test_read_answers_with_the_text_of_a_listed_file() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(json.dumps({"type": "read", "requestId": 5, "path": "model/vit.yaml"}))
            answer: dict[str, JsonValue] = await receive(client)
            text: str = (CONFIG_DIR / "model" / "vit.yaml").read_text(encoding="utf-8")
            assert answer == {
                "type": "file",
                "requestId": 5,
                "path": "model/vit.yaml",
                "text": text,
                "revision": YamlContent.revision_of(text),
                "entries": [
                    {
                        "key": "defaults",
                        "kind": "value",
                        "type": "other",
                        "value": [{"backbone": "base"}],
                        "comment": None,
                        "layout": {
                            "leadingComments": [],
                            "commentSpacing": None,
                            "itemLeadingComments": [{"identity": "backbone", "leadingComments": []}],
                        },
                    },
                    *(
                        {
                            "key": key,
                            "kind": "value",
                            "type": entry_type,
                            "value": value,
                            "comment": None,
                            "layout": {"leadingComments": [], "commentSpacing": None},
                        }
                        for key, entry_type, value in (
                            ("name", "string", "vit"),
                            ("patch_size", "integer", 16),
                            ("dropout", "float", 0.0),
                        )
                    ),
                ],
                "editScope": "full",
                "doc": None,
            }
            await client.send(json.dumps({"type": "read", "requestId": 6, "path": "../conftest.py"}))
            refusal: dict[str, JsonValue] = await receive(client)
            assert refusal["type"] == "failed"
            assert refusal["requestId"] == 6

    asyncio.run(scenario())


def edit_message(request_id: int, path: str, revision: JsonValue, edits: list[JsonValue]) -> str:
    return json.dumps({"type": "edit", "requestId": request_id, "path": path, "revision": revision, "edits": edits})


def test_edits_are_saved_to_the_file_and_composed_from_then_on(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(
                edit_message(
                    1,
                    "model/vit.yaml",
                    YamlContent.revision_of(text),
                    [
                        {"op": "set", "key": ["dropout"], "type": "float", "value": 0.5},
                        {"op": "add", "key": ["note"], "type": "string", "value": "edited"},
                    ],
                )
            )
            answer: dict[str, JsonValue] = await receive(client)
            saved: str = file.read_text(encoding="utf-8")
            assert answer["type"] == "file"
            assert answer["text"] == saved
            assert answer["revision"] == YamlContent.revision_of(saved)
            assert "dropout: 0.5" in saved
            assert saved.endswith("note: edited\n")
            assert "doc" not in answer
            await client.send(request("compose", 2))
            composed: dict[str, JsonValue] = await receive(client)
            assert '"note"' not in json.dumps(composed["document"])

    asyncio.run(scenario())


def test_edits_of_a_file_changed_since_it_was_read_are_refused(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        stale: str = YamlContent.revision_of(file.read_text(encoding="utf-8"))
        file.write_text(file.read_text(encoding="utf-8") + "extra: 1\n", encoding="utf-8")
        changed: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(edit_message(3, "model/vit.yaml", stale, [{"op": "remove", "key": ["extra"]}]))
            refusal: dict[str, JsonValue] = await receive(client)
            assert refusal["type"] == "failed"
            assert refusal["requestId"] == 3
            assert "changed after it was read" in str(refusal["message"])
            await client.send(edit_message(4, "../conftest.py", stale, [{"op": "remove", "key": ["extra"]}]))
            outside: dict[str, JsonValue] = await receive(client)
            assert outside["type"] == "failed"
            await client.send(edit_message(5, "model/vit.yaml", stale, []))
            empty: dict[str, JsonValue] = await receive(client)
            assert empty == {"type": "failed", "requestId": 5, "message": "edits must be a non-empty array"}
        assert file.read_text(encoding="utf-8") == changed

    asyncio.run(scenario())


def test_files_carry_their_explanation_from_the_docs_directory(tmp_path: Path) -> None:
    async def scenario() -> None:
        docs_dir: Path = tmp_path / "docs"
        (docs_dir / "model").mkdir(parents=True)
        (docs_dir / "model" / "vit.md").write_text("# ViT\n\n## `dropout` Dropout\n", encoding="utf-8")
        config_server = ConfigServer(CONFIG_DIR, "config", port=0, docs_dir=docs_dir)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(json.dumps({"type": "read", "requestId": 1, "path": "model/vit.yaml"}))
            explained: dict[str, JsonValue] = await receive(client)
            assert explained["doc"] == "# ViT\n\n## `dropout` Dropout\n"
            await client.send(json.dumps({"type": "read", "requestId": 2, "path": "model/resnet.yaml"}))
            unexplained: dict[str, JsonValue] = await receive(client)
            assert unexplained["doc"] is None

    asyncio.run(scenario())


def test_a_values_scope_refuses_edits_that_add_or_remove_keys_or_references(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        revision: str = YamlContent.revision_of(text)
        config_server = ConfigServer(config_dir, "config", port=0, edit_scope=EditScope.VALUES)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            refused_edits: list[JsonValue] = [
                {"op": "add", "key": ["note"], "type": "string", "value": "edited"},
                {"op": "remove", "key": ["dropout"]},
                {"op": "include", "group": "head", "option": "linear"},
                {"op": "exclude", "group": "backbone"},
            ]
            for request_id, edit in enumerate(refused_edits, start=1):
                await client.send(edit_message(request_id, "model/vit.yaml", revision, [edit]))
                refusal: dict[str, JsonValue] = await receive(client)
                assert refusal["type"] == "failed"
                assert "the values edit scope of this server does not allow" in str(refusal["message"])
            await client.send(
                edit_message(
                    8, "model/vit.yaml", revision, [{"op": "set", "key": ["defaults"], "type": "list", "value": []}]
                )
            )
            replaced_defaults: dict[str, JsonValue] = await receive(client)
            assert replaced_defaults["type"] == "failed"
            assert "defaults list" in str(replaced_defaults["message"])
            assert file.read_text(encoding="utf-8") == text
            allowed_edits: list[JsonValue] = [
                {"op": "set", "key": ["dropout"], "type": "other", "value": 0.4},
                {"op": "set", "key": ["dropout"], "type": "float", "value": 0.5},
                {"op": "choose", "group": "backbone", "option": "large"},
            ]
            await client.send(edit_message(9, "model/vit.yaml", revision, allowed_edits))
            answer: dict[str, JsonValue] = await receive(client)
            assert answer["type"] == "file"
            assert answer["editScope"] == "values"
            saved: str = file.read_text(encoding="utf-8")
            assert "dropout: 0.5" in saved
            assert "backbone: large" in saved

    asyncio.run(scenario())


def test_other_clients_hear_of_edits_and_everyone_of_outside_changes(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0, file_poll_interval=0.05)
        async with running(config_server) as url, connect(url) as editor, connect(url) as viewer:
            await receive(editor)
            await receive(viewer)
            edit: list[JsonValue] = [{"op": "set", "key": ["dropout"], "type": "float", "value": 0.5}]
            await editor.send(edit_message(1, "model/vit.yaml", YamlContent.revision_of(text), edit))
            assert (await receive(editor))["type"] == "file"
            assert await receive(viewer) == {"type": "changed", "requestId": None, "paths": ["model/vit.yaml"]}
            (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
            file.unlink()
            for client in (editor, viewer):
                # A poll may fall between the two changes, so they can arrive in one message or two.
                heard: set[JsonValue] = set()
                while heard != {"model/bert.yaml", "model/vit.yaml"}:
                    message: dict[str, JsonValue] = await receive(client)
                    assert message["type"] == "changed"
                    paths: JsonValue = message["paths"]
                    assert isinstance(paths, list)
                    heard.update(path for path in paths if isinstance(path, str))

    asyncio.run(scenario())


def test_the_poll_interval_must_be_positive() -> None:
    with pytest.raises(ValueError, match="file_poll_interval"):
        ConfigServer(CONFIG_DIR, "config", port=0, file_poll_interval=0)


def test_requests_failing_unexpectedly_are_still_answered(monkeypatch: pytest.MonkeyPatch) -> None:
    def broken(encoder: DocumentEncoder, composition: object) -> dict[str, JsonValue]:
        raise RuntimeError("broken encoder")

    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        monkeypatch.setattr(DocumentEncoder, "encode", broken)
        async with running(config_server) as url, connect(url) as client:
            greeting: dict[str, JsonValue] = await receive(client)
            assert greeting == {
                "type": "composeFailed",
                "message": "The server could not compose the config; its log tells why",
            }
            await client.send(request("compose", 6))
            answer: dict[str, JsonValue] = await receive(client)
            assert answer["type"] == "failed"
            assert answer["requestId"] == 6

    asyncio.run(scenario())


def test_choosing_an_option_the_group_lacks_is_refused(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            choose: list[JsonValue] = [{"op": "choose", "group": "backbone", "option": "huge"}]
            await client.send(edit_message(1, "model/vit.yaml", YamlContent.revision_of(text), choose))
            refusal: dict[str, JsonValue] = await receive(client)
            assert refusal["type"] == "failed"
            assert "huge is not an option of model/backbone" in str(refusal["message"])
        assert file.read_text(encoding="utf-8") == text

    asyncio.run(scenario())


def test_an_edit_whose_client_leaves_is_still_saved_and_announced(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    write = DirectoryFiles.write
    is_writing: threading.Event = threading.Event()
    may_finish: threading.Event = threading.Event()

    def held_write(directory: DirectoryFiles, path: str, text: str, expected: str) -> None:
        is_writing.set()
        assert may_finish.wait(timeout=5)
        write(directory, path, text, expected)

    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0, file_poll_interval=0.05)
        monkeypatch.setattr(DirectoryFiles, "write", held_write)
        async with running(config_server) as url, connect(url) as viewer:
            await receive(viewer)
            async with connect(url) as editor:
                await receive(editor)
                edit: list[JsonValue] = [{"op": "set", "key": ["dropout"], "type": "float", "value": 0.5}]
                await editor.send(edit_message(1, "model/vit.yaml", YamlContent.revision_of(text), edit))
                assert await asyncio.to_thread(is_writing.wait, 5)
            # The editor has left while its save is under way.
            may_finish.set()
            assert await receive(viewer) == {"type": "changed", "requestId": None, "paths": ["model/vit.yaml"]}
            saved: str = file.read_text(encoding="utf-8")
            assert "dropout: 0.5" in saved
            # The next edit is made on the saved file, after the first save ended.
            again: list[JsonValue] = [{"op": "set", "key": ["dropout"], "type": "float", "value": 0.6}]
            await viewer.send(edit_message(2, "model/vit.yaml", YamlContent.revision_of(saved), again))
            assert (await receive(viewer))["type"] == "file"
        assert "dropout: 0.6" in file.read_text(encoding="utf-8")

    asyncio.run(scenario())


def test_the_watch_survives_a_failed_check(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    changes = FileChangeWatcher.changes
    has_failed: threading.Event = threading.Event()

    def flaky_changes(watcher: FileChangeWatcher) -> tuple[str, ...]:
        if not has_failed.is_set():
            has_failed.set()
            raise PermissionError("cannot read the directory")
        return changes(watcher)

    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        config_server = ConfigServer(config_dir, "config", port=0, file_poll_interval=0.05)
        monkeypatch.setattr(FileChangeWatcher, "changes", flaky_changes)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            assert await asyncio.to_thread(has_failed.wait, 5)
            (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
            assert await receive(client) == {"type": "changed", "requestId": None, "paths": ["model/bert.yaml"]}

    asyncio.run(scenario())


def test_changes_made_while_no_client_was_connected_are_not_announced(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        config_server = ConfigServer(config_dir, "config", port=0, file_poll_interval=0.05)
        async with running(config_server) as url:
            async with connect(url) as first:
                await receive(first)
            (config_dir / "model" / "bert.yaml").write_text("name: bert\n", encoding="utf-8")
            async with connect(url) as second:
                greeting: dict[str, JsonValue] = await receive(second)
                assert greeting["type"] == "composed"
                (config_dir / "model" / "gpt.yaml").write_text("name: gpt\n", encoding="utf-8")
                # The greeting already holds bert.yaml; only the change made after it is announced.
                assert await receive(second) == {"type": "changed", "requestId": None, "paths": ["model/gpt.yaml"]}

    asyncio.run(scenario())


def test_two_clients_editing_one_revision_at_once_save_one_edit(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        revision: str = YamlContent.revision_of(file.read_text(encoding="utf-8"))
        config_server = ConfigServer(config_dir, "config", port=0)
        async with running(config_server) as url, connect(url) as first, connect(url) as second:
            await receive(first)
            await receive(second)
            for request_id, (client, value) in enumerate(((first, 0.5), (second, 0.6)), start=1):
                edit: list[JsonValue] = [{"op": "set", "key": ["dropout"], "type": "float", "value": value}]
                await client.send(edit_message(request_id, "model/vit.yaml", revision, edit))
            answers: dict[str, str] = {}
            notices: list[JsonValue] = []
            for client in (first, second):
                while True:
                    message: dict[str, JsonValue] = await receive(client)
                    if message["type"] == "changed":
                        notices.append(message["paths"])
                        continue
                    answers[str(message["requestId"])] = str(message["type"])
                    break
            assert sorted(answers.values()) == ["failed", "file"]
            saved: str = file.read_text(encoding="utf-8")
            winner: float = 0.5 if answers["1"] == "file" else 0.6
            assert f"dropout: {winner}" in saved
            # Only the client whose edit lost hears of the other's save.
            assert notices == [["model/vit.yaml"]]

    asyncio.run(scenario())


def test_a_values_scope_refuses_writing_new_interpolations(tmp_path: Path) -> None:
    async def scenario() -> None:
        config_dir: Path = tmp_path / "conf"
        shutil.copytree(CONFIG_DIR, config_dir)
        file: Path = config_dir / "model" / "vit.yaml"
        text: str = file.read_text(encoding="utf-8")
        config_server = ConfigServer(config_dir, "config", port=0, edit_scope=EditScope.VALUES)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            secret: list[JsonValue] = [{"op": "set", "key": ["name"], "type": "string", "value": "${oc.env:HOME}"}]
            await client.send(edit_message(1, "model/vit.yaml", YamlContent.revision_of(text), secret))
            refusal: dict[str, JsonValue] = await receive(client)
            assert refusal["type"] == "failed"
            assert "interpolations" in str(refusal["message"])
        assert file.read_text(encoding="utf-8") == text

    asyncio.run(scenario())


@pytest.mark.parametrize("host", ["localhost", "127.0.0.1"])
def test_client_urls_reach_the_server_with_any_token(host: str) -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", host=host, port=0, access_token="a+b&c#d%e f")
        async with config_server.start() as server:
            url: str = config_server.client_url(server)
            assert url == f"ws://{host}:{ConfigServer.port_of(server)}/?token=a%2Bb%26c%23d%25e%20f"
            async with connect(url) as client:
                assert (await receive(client))["type"] == "composed"

    asyncio.run(scenario())


def test_a_server_on_any_port_listens_on_one_port_for_every_address() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", host="localhost", port=0)
        async with config_server.start() as server:
            ports: set[int] = {int(socket.getsockname()[1]) for socket in server.sockets}
            assert len(ports) == 1
            async with connect(config_server.client_url(server)) as client:
                assert (await receive(client))["type"] == "composed"

    asyncio.run(scenario())


async def printed_url(config_server: ConfigServer, capsys: pytest.CaptureFixture[str]) -> str:
    serving: asyncio.Task[None] = asyncio.create_task(config_server.serve_forever())
    printed: str = ""
    async with asyncio.timeout(5):
        while "listening" not in printed:
            # The server prints once it listens; the output is checked until it has.
            await asyncio.sleep(0.01)
            printed += capsys.readouterr().err
    serving.cancel()
    with pytest.raises(asyncio.CancelledError):
        await serving
    return printed


def test_the_url_pages_connect_to_is_printed_with_a_generated_token(capsys: pytest.CaptureFixture[str]) -> None:
    config_server: ConfigServer = ConfigServer(CONFIG_DIR, "config", port=0)
    printed: str = asyncio.run(printed_url(config_server, capsys))
    assert f"?token={config_server.access_token}" in printed


def test_a_token_the_application_gave_is_not_printed(capsys: pytest.CaptureFixture[str]) -> None:
    config_server: ConfigServer = ConfigServer(CONFIG_DIR, "config", port=0, access_token="given-secret")
    printed: str = asyncio.run(printed_url(config_server, capsys))
    assert "given-secret" not in printed
    assert "ws://localhost:" in printed

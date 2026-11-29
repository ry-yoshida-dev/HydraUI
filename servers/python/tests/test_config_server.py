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

from hydra_ui_server import AppliedConfig, ConfigSelection, ConfigServer, JsonValue, YamlContent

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


def overrides_of(body: dict[str, JsonValue]) -> JsonValue:
    document: JsonValue = body["document"]
    assert isinstance(document, dict)
    return document["overrides"]


def request(kind: str, request_id: int, groups: dict[str, str | None]) -> str:
    return json.dumps({"type": kind, "requestId": request_id, "selection": {"groups": groups}})


def test_clients_receive_the_applied_config_on_connect() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(
            CONFIG_DIR, "config", initial_selection=ConfigSelection(groups={"model": "vit"}), port=0
        )
        async with running(config_server) as url, connect(url) as client:
            greeting: dict[str, JsonValue] = await receive(client)
            assert greeting["type"] == "applied"
            assert greeting["requestId"] is None
            assert overrides_of(greeting) == ["model=vit"]

    asyncio.run(scenario())


def test_compose_answers_only_the_requester_and_applies_nothing() -> None:
    async def scenario() -> None:
        applied: list[AppliedConfig] = []
        config_server = ConfigServer(CONFIG_DIR, "config", on_apply=applied.append, port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(request("compose", 3, {"optimizer": "sgd"}))
            answer: dict[str, JsonValue] = await receive(client)
            assert answer["type"] == "composed"
            assert answer["requestId"] == 3
            assert overrides_of(answer) == ["optimizer=sgd"]
        assert applied == []
        assert config_server.current.overrides == ()

    asyncio.run(scenario())


def test_apply_reaches_the_application_and_every_client() -> None:
    async def scenario() -> None:
        applied: list[AppliedConfig] = []
        threads: set[int] = set()

        def on_apply(config: AppliedConfig) -> None:
            threads.add(threading.get_ident())
            applied.append(config)

        config_server = ConfigServer(CONFIG_DIR, "config", on_apply=on_apply, port=0)
        async with running(config_server) as url, connect(url) as editor, connect(url) as viewer:
            await receive(editor)
            await receive(viewer)
            await editor.send(request("apply", 9, {"model": "vit"}))
            for client, request_id in ((editor, 9), (viewer, None)):
                answer: dict[str, JsonValue] = await receive(client)
                assert answer["type"] == "applied"
                assert answer["requestId"] == request_id
                assert overrides_of(answer) == ["model=vit"]
        assert [config.overrides for config in applied] == [("model=vit",)]
        assert config_server.current.config.model.name == "vit"
        assert threading.get_ident() not in threads

    asyncio.run(scenario())


def test_rejected_configs_are_reported_and_not_applied() -> None:
    def on_apply(config: AppliedConfig) -> None:
        raise ValueError("vit needs a GPU")

    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", on_apply=on_apply, port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(request("apply", 4, {"model": "vit"}))
            answer: dict[str, JsonValue] = await receive(client)
            assert answer["type"] == "failed"
            assert answer["requestId"] == 4
            assert "vit needs a GPU" in str(answer["message"])
        assert config_server.current.config.model.name == "resnet"

    asyncio.run(scenario())


def test_failures_are_answered_with_the_reason() -> None:
    async def scenario() -> None:
        config_server = ConfigServer(CONFIG_DIR, "config", port=0)
        async with running(config_server) as url, connect(url) as client:
            await receive(client)
            await client.send(request("compose", 5, {"model": "bert"}))
            unknown: dict[str, JsonValue] = await receive(client)
            assert unknown == {"type": "failed", "requestId": 5, "message": "Unknown option of model: bert"}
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
                assert (await receive(client))["type"] == "applied"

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
                "entries": YamlContent(text).entries(),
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
            await client.send(request("compose", 2, {"model": "vit"}))
            composed: dict[str, JsonValue] = await receive(client)
            assert '"note"' in json.dumps(composed["document"])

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
            await client.send(edit_message(4, "../conftest.py", stale, []))
            outside: dict[str, JsonValue] = await receive(client)
            assert outside["type"] == "failed"
        assert file.read_text(encoding="utf-8") == changed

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

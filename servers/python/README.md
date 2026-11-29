# hydra-ui-server

## Overview

Python side of HydraUI. `ConfigServer` speaks [spec/config-protocol.md](../../spec/config-protocol.md) over WebSocket:
it composes a Hydra config directory with the group choices and values edited in the browser, using Hydra's own
composition so the result matches the command line, and hands each applied config to the application. It also reads
the YAML files of the directory key by key and saves edits of them, keeping their comments, order and layout. Hydra's global
state is swapped only while composing, so the server can run inside an application started with `@hydra.main`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/hydra_ui_server](src/hydra_ui_server) | Server, composition, document encoding and protocol codec |
| [examples](examples) | Example config directory and a server printing applied configs |
| [tests](tests) | Composition, encoding and protocol tests, and end-to-end tests over a real WebSocket |
| [pyproject.toml](pyproject.toml) | Project and dependencies |

## Examples

```bash
uv sync
uv run python examples/serve_example.py
```

Read the current config where it is used, or react to each change; `on_apply` runs on a worker thread and may raise to
reject a config:

```python
server = ConfigServer("conf", "config", on_apply=lambda applied: print(applied.overrides))
threshold = server.current.config.detector.threshold
```

Run it beside other asyncio servers, such as a VideoPlayerUI analysis server:

```python
await asyncio.gather(config_server.serve_forever(), analysis_server.serve_forever())
```

Only pages given the server's access token can connect; pass it in the WebSocket URL as `?token=...`. Generate it in
the application and hand it to both the server and the page, or let the server generate one and print the URL:

```python
server = ConfigServer("conf", "config", access_token=os.environ["HYDRA_UI_TOKEN"])
```

```bash
HYDRA_UI_TOKEN=dev-secret uv run python examples/serve_example.py
```

Pages served from other hosts must also be allowed explicitly with `allowed_origins`.

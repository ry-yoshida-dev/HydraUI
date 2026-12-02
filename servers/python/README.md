# hydra-ui-server

## Overview

Python side of HydraUI. `ConfigServer` speaks [spec/config-protocol.md](../../spec/config-protocol.md) over WebSocket:
it composes a Hydra config directory with the group choices and values edited in the browser, using Hydra's own
composition so the result matches the command line. It also reads the YAML files of the directory key by key and saves
edits of them, changing only the edited lines; the application reads the saved files itself. Hydra's global state is
swapped only while composing, one composition at a time across the process, so the server can run inside an
application started with `@hydra.main`; only code of the application that reads Hydra's global state itself, such as a
call to `hydra.compose`, on another thread while a composition runs sees the server's state instead of its own.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/hydra_ui_server](src/hydra_ui_server) | Server, composition, document encoding and protocol codec |
| [examples](examples) | Example config directory and a server for it |
| [tests](tests) | Composition, encoding and protocol tests, and end-to-end tests over a real WebSocket |
| [pyproject.toml](pyproject.toml) | Project and dependencies |

## Examples

```bash
uv sync
uv run python examples/serve_example.py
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

To let people tune values and choose options without adding or removing keys or references, start the server with the
`values` edit scope; it refuses every other edit:

```python
server = ConfigServer("conf", "config", edit_scope=EditScope.VALUES)
```

```bash
uv run python examples/serve_example.py --edit-scope values
```

To explain the config to the people tuning it, give the server a directory of Markdown files, one per YAML file:
`docs/detector/yolo.md` explains `conf/detector/yolo.yaml`. Its level-2 headings name the keys they explain, such as
`` ## `thresholds.iou` Overlap threshold ``, and the images it refers to inside the directory are sent with it, so
explanations can hold figures, tables and links. See [Explanations](../../spec/config-protocol.md#explanations).

```python
server = ConfigServer("conf", "config", docs_dir="docs")
```

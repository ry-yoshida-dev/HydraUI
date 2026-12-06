# hydra-ui-server

## Overview

Python side of HydraUI. `ConfigServer` lets HydraUI compose a Hydra config directory with Hydra itself, so the result
matches what the application gets, and read and edit its YAML files from the browser over WebSocket, as the
[config protocol](https://github.com/ry-yoshida-dev/HydraUI/blob/main/spec/config-protocol.md) describes. Edits are
saved to the files; the application reads them itself. The server can run inside an application started with
`@hydra.main`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/hydra_ui_server](src/hydra_ui_server) | Server, composition, file editing, document encoding and protocol codec |
| [examples](examples) | Example config directory and a server for it |
| [tests](tests) | Unit tests, and end-to-end tests over a real WebSocket |
| [pyproject.toml](pyproject.toml) | Project and dependencies |
| [uv.lock](uv.lock) | Exact versions of the dependencies |
| [.python-version](.python-version) | Python version used for development |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

## Examples

```bash
uv sync
uv run python examples/serve_example.py
```

Run it beside other asyncio servers of the application:

```python
await asyncio.gather(config_server.serve_forever(), other_server.serve_forever())
```

Only pages given the server's access token can connect; pass it in the WebSocket URL as `?token=...`. Generate it in
the application and hand it to both the server and the page, or let the server generate one; the server prints the URL
pages connect to on standard error when it starts, with the token only if it generated it:

```python
server = ConfigServer("conf", "config", access_token=os.environ["HYDRA_UI_TOKEN"])
```

```bash
HYDRA_UI_TOKEN=dev-secret uv run python examples/serve_example.py
```

Pages served from other hosts must also be allowed explicitly with `allowed_origins`.

The token also lets a page read the composed config, which resolves interpolations: with the default `full` edit scope,
a page can write `${oc.env:NAME}` into a file and read the server's environment. Hand that token only to people who may
read it; the `values` scope refuses interpolations a value did not already hold.

To let people tune values and choose options without adding or removing keys or references, start the server with the
`values` edit scope; it refuses every other edit, and values writing new interpolations:

```python
server = ConfigServer("conf", "config", edit_scope=EditScope.VALUES)
```

```bash
uv run python examples/serve_example.py --edit-scope values
```

To explain the config to the people tuning it, give the server a directory of Markdown files, one per YAML file:
`docs/detector/yolo.md` explains `conf/detector/yolo.yaml`. Its level-2 headings name the keys they explain, such as
`` ## `thresholds.iou` Overlap threshold ``, and the images it refers to inside the directory are sent with it, so
explanations can hold figures, tables and links. See
[Explanations](https://github.com/ry-yoshida-dev/HydraUI/blob/main/spec/config-protocol.md#explanations).

```python
server = ConfigServer("conf", "config", docs_dir="docs")
```

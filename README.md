# HydraUI

## Overview

HydraUI shows and edits [Hydra](https://hydra.cc) configs from a browser instead of YAML files and command lines. A
Python server composes the config directory with Hydra itself. The React parts show how the config is put together: a
map of the YAML files the composition loads, nested as their defaults lists load them, that zooms and pans and can
draw an arrow wherever one file reads a value another file wrote; a tree of every file in the
config directory, telling the files in use from the ones the current config does not use; and each file as a form
whose edits are saved back to the YAML file, keeping its comments and layout. Applied configs are handed to the running Python application, so the parts are meant to sit in a narrow column
beside another view, such as a [VideoPlayerUI](https://github.com/ry-yoshida-dev/VideoPlayerUI) player whose analyzer
it tunes.

| Package | Role |
|---------|------|
| [packages/core](packages/core) | Platform-independent session, protocol client and value editing |
| [packages/web](packages/web) | React `ConfigExplorer`, its parts `ConfigStructureMap`, `ConfigFileTree`, `ConfigFileEditor` and `ConfigFileView`, and the hooks connecting them to a server |
| [servers/python](servers/python) | Python `ConfigServer`: composes with Hydra and hands applied configs to the application |
| [examples/web](examples/web) | Demo page: the explorer beside the config the application receives |
| [spec](spec) | [Config protocol](spec/config-protocol.md) between the browser and the server |

## Installation

Python server, from this repository:

```bash
pip install "hydra-ui-server @ git+https://github.com/ry-yoshida-dev/HydraUI#subdirectory=servers/python"
```

The npm packages are attached to each GitHub release as tarballs and are not on the npm registry. Pin both to the same
release under `overrides` so that the dependency of `@hydra-ui/web` on `@hydra-ui/core` resolves to the release:

```json
{
  "dependencies": {
    "@hydra-ui/web": "https://github.com/ry-yoshida-dev/HydraUI/releases/download/v0.1.0/hydra-ui-web-0.1.0.tgz"
  },
  "overrides": {
    "@hydra-ui/core": "https://github.com/ry-yoshida-dev/HydraUI/releases/download/v0.1.0/hydra-ui-core-0.1.0.tgz",
    "@hydra-ui/web": "https://github.com/ry-yoshida-dev/HydraUI/releases/download/v0.1.0/hydra-ui-web-0.1.0.tgz"
  }
}
```

## Usage

Serve the config directory from the application that uses it:

```python
from hydra_ui_server import AppliedConfig, ConfigServer

def reconfigure(applied: AppliedConfig) -> None:
    detector.threshold = applied.config.detector.threshold  # raise to reject the config

ConfigServer("conf", "config", on_apply=reconfigure, port=8766, access_token=os.environ["HYDRA_UI_TOKEN"]).run()
```

Place the explorer beside the application's view, giving it the same token (without one, the server generates a token
and logs the URL to connect to):

```tsx
import { ConfigExplorer, useConfigSession } from "@hydra-ui/web";

function Analyzer({ token }: { readonly token: string }): ReactElement {
  const session = useConfigSession({ url: `ws://localhost:8766/?token=${token}` });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", height: "100vh" }}>
      <ConfigExplorer session={session} />
      <VideoPlayer source={file} />
    </div>
  );
}
```

The explorer edits the file picked in the map or the tree, one level of keys at a time: values are changed in place,
keys are added at the end of a level and deleted by checking them. Each change is written to the file as soon as it is
made (a text box's value on Enter or when the box is left), and the config is composed again; in the session's live mode
(`isLiveApply`), each save also gives the application the new config. ⌘F / Ctrl+F filters files and keys, and a file
changed by another client or program is announced with the lines that changed. The parts can also be placed on their
own; see [packages/web](packages/web).

## Development

```bash
npm install
npm run build
export HYDRA_UI_TOKEN=dev-secret
(cd servers/python && uv sync && uv run python examples/serve_example.py) &
npm run dev --workspace examples/web
```

GitHub Actions runs the npm `test`, `typecheck`, `lint` and `format:check` scripts, plus ruff, mypy, basedpyright and
pytest for [servers/python](servers/python). Pushing a tag `vX.Y.Z` whose version every package carries publishes the
npm tarballs as a release.

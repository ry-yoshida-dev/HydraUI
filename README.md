# HydraUI

## Overview

HydraUI shows and edits [Hydra](https://hydra.cc) configs in a browser. A Python server composes the config directory
with Hydra itself; React parts show a map of the loaded YAML files and the values they share, a tree of every file, and
each file as a form whose edits, its defaults list's references included, are saved back to the YAML file with its
comments kept. The parts sit in a narrow column beside the application's own view, such as a
[VideoPlayerUI](https://github.com/ry-yoshida-dev/VideoPlayerUI) player whose analyzer they tune.

| Package | Role |
|---------|------|
| [packages/core](packages/core) | Platform-independent session, protocol client and value editing |
| [packages/web](packages/web) | React `ConfigExplorer`, its parts `ConfigStructureMap`, `ConfigFileTree`, `ConfigFileEditor` and `ConfigFileView`, and the hooks connecting them to a server |
| [servers/python](servers/python) | Python `ConfigServer`: composes with Hydra, and reads and edits the YAML files |
| [examples/web](examples/web) | Demo page: the explorer beside the place of the application's view |
| [e2e](e2e) | End-to-end tests driving the demo page in a browser against the example server |
| [spec](spec) | [Config protocol](spec/config-protocol.md) between the browser and the server |

## Installation

Python server, from the same release of this repository:

```bash
pip install "hydra-ui-server @ git+https://github.com/ry-yoshida-dev/HydraUI@v0.1.0#subdirectory=servers/python"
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

Serve the config directory:

```python
import os

from hydra_ui_server import ConfigServer

ConfigServer("conf", "config", port=8766, access_token=os.environ["HYDRA_UI_TOKEN"]).run()
```

Place the explorer beside the application's view, giving it the same token (without one, the server generates a token
and prints the URL with the token to connect to):

```tsx
import type { ReactElement, ReactNode } from "react";
import { ConfigExplorer, useConfigSession } from "@hydra-ui/web";

function Analyzer({ token, children }: { readonly token: string; readonly children: ReactNode }): ReactElement {
  const session = useConfigSession({ url: `ws://localhost:8766/?token=${token}` });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", height: "100vh" }}>
      <ConfigExplorer session={session} />
      {children}
    </div>
  );
}
```

The explorer edits the file picked in the map or the tree: values, keys, and the references of its defaults list. Each
change is saved to the file as it is made and the config is composed again; undo and redo (⌘Z / ⇧⌘Z) work across every
file. A server started with the `values` edit scope lets only values and options change, and one given a directory of
Markdown files shows each file's and each key's explanation; see [servers/python](servers/python). The parts can also
be placed on their own; see [packages/web](packages/web).

## Development

npm 11.10 or later is required: `.npmrc` skips releases newer than 7 days, a setting older npm would ignore, so
installing with older npm fails instead.

```bash
npm install
npm run build
export HYDRA_UI_TOKEN=dev-secret
(cd servers/python && uv sync && uv run python examples/serve_example.py) &
npm run dev --workspace examples/web
```

`npm run e2e` runs the browser tests of [e2e](e2e) once its Chromium is installed with `npx playwright install chromium`
from `e2e`. GitHub Actions runs the npm `test`, `typecheck`, `lint`, `format:check` and `e2e` scripts, plus ruff, mypy,
basedpyright and pytest for [servers/python](servers/python). Pushing a tag `vX.Y.Z` on a commit of `main` whose version every package and the
server carry publishes the npm tarballs as a release, with a `SHA256SUMS` file and build provenance attestations.

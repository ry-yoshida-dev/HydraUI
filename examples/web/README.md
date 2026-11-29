# examples/web

## Overview

Demo page: `ConfigExplorer` beside the place the application's own view takes. It connects to `ws://localhost:8766`, or to the `ws:` or `wss:` URL in `VITE_CONFIG_SERVER_URL`,
passing the server's access token from `HYDRA_UI_TOKEN`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Page sources |
| [index.html](index.html) | Page shell |
| [vite.config.ts](vite.config.ts) | Vite configuration |

## Examples

```bash
export HYDRA_UI_TOKEN=dev-secret
(cd ../../servers/python && uv run python examples/serve_example.py) &
npm run dev
```

Open `?docPlacement=inline`, `beside`, `page` or `split` to try where explanations of keys open.

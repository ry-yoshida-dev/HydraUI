# examples/web

## Overview

Demo page: `ConfigExplorer` beside the place the application's own view takes. It connects to `ws://localhost:8766`, or to the `ws:` or `wss:` URL in `VITE_CONFIG_SERVER_URL`,
passing the server's access token: `HYDRA_UI_TOKEN` in the dev server, and `token` in the fragment of the page's address
(`#token=...`) in a build, which never contains the token.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Page sources |
| [index.html](index.html) | Page shell |
| [vite.config.ts](vite.config.ts) | Vite configuration |
| [package.json](package.json) | Dependencies and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript configuration |

## Examples

```bash
export HYDRA_UI_TOKEN=dev-secret
(cd ../../servers/python && uv run python examples/serve_example.py) &
npm run dev
```

A build is opened with the token in the fragment of its address, such as `http://localhost:4173/#token=dev-secret`
after `npm run build && npm run preview`; the page removes it from the address once read.

Open `?docPlacement=inline`, `beside`, `page` or `split` to try where explanations of keys open.

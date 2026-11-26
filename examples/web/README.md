# examples/web

## Overview

Demo page: `ConfigExplorer` beside a stand-in for the application's view, which shows the command line and YAML of the
config the application runs with. It connects to `ws://localhost:8766`, or to `VITE_CONFIG_SERVER_URL`.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src) | Page sources |
| [index.html](index.html) | Page shell |
| [vite.config.ts](vite.config.ts) | Vite configuration |

## Examples

```bash
(cd ../../servers/python && uv run python examples/serve_example.py)
npm run dev
```

# e2e

## Overview

End-to-end tests driving the [demo page](../examples/web) in Chromium with [Playwright](https://playwright.dev), against
the example server of [servers/python](../servers/python). Each test serves its own copy of the example config, edits
it through the page, and checks the files saved.

## Components

| Component | Responsibility |
|-----------|----------------|
| [tests](tests/README.md) | The tests |
| [playwright.config.ts](playwright.config.ts) | Playwright configuration, starting the demo page's dev server |
| [package.json](package.json) | Dependencies and scripts |
| [tsconfig.json](tsconfig.json) | TypeScript configuration |

## Examples

From the repository root, after `npm install`, `npm run build` and `uv sync` in `servers/python`:

```bash
npx playwright install chromium   # once, from e2e
npm run e2e
```

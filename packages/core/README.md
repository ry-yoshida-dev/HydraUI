# @hydra-ui/core

## Overview

Platform-independent half of HydraUI. `ConfigSession` keeps the edits, asks the config server to compose them as they
change (taking only the answer to the latest edit), recomposes edits made while the server was away, and reads and
saves the YAML files of the config directory. `FileDraft` holds the unsaved changes to a file's keys and the references
of its defaults list, the edits that save them, and the changes those edits cannot save. `parseFileDoc` splits a
file's Markdown explanation by the keys it explains. `WebSocketConfigTransport` speaks
[spec/config-protocol.md](../../spec/config-protocol.md) and reconnects with backoff; server messages are parsed into
domain types at the boundary.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [test](test/README.md) | Unit tests |

## Examples

The URL carries the access token the config server was started with:

```ts
const session = new ConfigSession(new WebSocketConfigTransport({ url: `ws://localhost:8766/?token=${token}` }));
session.subscribe((snapshot: SessionSnapshot) => render(snapshot));
session.open();

const content: ConfigFileContent = await session.readFile("model/vit.yaml");
if (content.entries !== null) {
  const draft: FileDraft = new FileDraft(content.entries).withValue(["dropout"], "float", 0.2);
  await session.editFile(content.path, content.revision, draft.edits);
}
```

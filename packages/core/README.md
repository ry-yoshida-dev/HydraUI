# @hydra-ui/core

## Overview

Platform-independent half of HydraUI: a session with the config server that shows the composed config and reads and
saves the YAML files of the config directory, drafts of the changes to a file's keys and references, and the
explanations of its keys. It speaks [spec/config-protocol.md](../../spec/config-protocol.md) over a WebSocket.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [test](test/README.md) | Unit tests |
| [package.json](package.json) | Package manifest, entry points and scripts |
| [tsconfig.json](tsconfig.json) | Type checking of the sources and tests |
| [tsconfig.build.json](tsconfig.build.json) | Build of the sources into `dist` |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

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

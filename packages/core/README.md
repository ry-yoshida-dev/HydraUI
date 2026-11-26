# @hydra-ui/core

## Overview

Platform-independent half of HydraUI. `ConfigSession` keeps the edits, asks the config server to compose them as they
change (taking only the answer to the latest edit), applies them on request or live, and recomposes edits made while
the server was away. `WebSocketConfigTransport` speaks [spec/config-protocol.md](../../spec/config-protocol.md) and
reconnects with backoff; server messages are parsed into domain types at the boundary.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/session](src/session) | `ConfigSession`, its snapshot and request states |
| [src/transport](src/transport) | `ConfigTransport` contract, connection state and the WebSocket implementation |
| [src/protocol](src/protocol) | Client and server messages and their parsing |
| [src/document](src/document) | Composed document types: groups, sections, fields, selections |
| [src/values](src/values) | Text form of values and arrow-key stepping of numbers |
| [src/json](src/json) | JSON value type and structural equality |
| [src/event](src/event) | Listener set used for subscriptions |
| [test](test) | Session, parser, value and listing tests |

## Examples

```ts
const session = new ConfigSession(new WebSocketConfigTransport({ url: "ws://localhost:8766" }));
session.subscribe((snapshot) => render(snapshot));
session.open();
session.selectGroup("model", "vit");
session.setValue("model.dropout", 0.2);
session.apply();
```

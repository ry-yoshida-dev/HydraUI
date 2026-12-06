# protocol

## Overview

Messages of [spec/config-protocol.md](../../../../spec/config-protocol.md) and their validation.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ClientMessage.ts](ClientMessage.ts) | Compose, file read and file edit requests |
| [ServerMessage.ts](ServerMessage.ts) | Composed, file, changed, failed and compose-failed messages |
| [ServerMessageParser.ts](ServerMessageParser.ts) | Parsing server text into domain types |
| [JsonReader.ts](JsonReader.ts) | Typed reading of parsed JSON objects |
| [ProtocolError.ts](ProtocolError.ts) | Error of messages outside the protocol |

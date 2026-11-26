# transport

## Overview

Channel between a session and a config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigTransport.ts](ConfigTransport.ts) | Contract of a channel that reconnects until closed |
| [TransportListener.ts](TransportListener.ts) | Receiver of messages, state changes and unreadable messages |
| [ConnectionState.ts](ConnectionState.ts) | Connecting, open or closed with the retry delay |
| [WebSocketConfigTransport.ts](WebSocketConfigTransport.ts) | Browser `WebSocket` channel with exponential backoff |
| [WebSocketConfigTransportOptions.ts](WebSocketConfigTransportOptions.ts) | Server address and retry delays |

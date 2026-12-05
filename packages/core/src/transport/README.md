# transport

## Overview

Channel between a session and a config server.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigTransport.ts](ConfigTransport.ts) | Contract of a channel that reconnects until closed |
| [TransportListener.ts](TransportListener.ts) | Receiver of messages, state changes and unreadable messages |
| [TransportState.ts](TransportState.ts) | Connecting, open, or lost with the retry delay |
| [WebSocketConfigTransport.ts](WebSocketConfigTransport.ts) | Browser `WebSocket` channel with exponential backoff |
| [WebSocketConfigTransportOptions.ts](WebSocketConfigTransportOptions.ts) | Server address, retry delays and the socket to use |
| [ConfigSocket.ts](ConfigSocket.ts) | The part of a `WebSocket` the channel uses |

# session

## Overview

A session connected to a config server, and its state as it changes.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useConfigSession.ts](useConfigSession.ts) | Session connected over WebSocket while mounted |
| [UseConfigSessionOptions.ts](UseConfigSessionOptions.ts) | Options of `useConfigSession` |
| [useSessionSnapshot.ts](useSessionSnapshot.ts) | Current snapshot of a session |

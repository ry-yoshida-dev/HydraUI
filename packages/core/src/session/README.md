# session

## Overview

Session with a config server: the composed config, and file reads and edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigSession.ts](ConfigSession.ts) | Composition, and file reads and edits against one server |
| [SessionSnapshot.ts](SessionSnapshot.ts) | Immutable state handed to subscribers |
| [ConnectionState.ts](ConnectionState.ts) | The transport's state while open, or disconnected before opening and after closing |
| [RequestState.ts](RequestState.ts) | Progress of the latest compose |
| [ProtocolProblem.ts](ProtocolProblem.ts) | A server message this side could not read, or a request the server could not |
| [FileReadError.ts](FileReadError.ts) | Error of a config file that could not be read, and whether the server refused or no answer came |
| [FileEditError.ts](FileEditError.ts) | Error of config file edits that were not saved |

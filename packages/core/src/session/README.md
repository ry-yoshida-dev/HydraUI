# session

## Overview

Editing session: the edits, the config composed from them, and file reads and edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigSession.ts](ConfigSession.ts) | Edits, composition, and file reads and edits against one server |
| [SessionSnapshot.ts](SessionSnapshot.ts) | Immutable state handed to subscribers |
| [RequestState.ts](RequestState.ts) | Progress of the latest compose |
| [FileReadError.ts](FileReadError.ts) | Error of a config file that could not be read |
| [FileEditError.ts](FileEditError.ts) | Error of config file edits that were not saved |

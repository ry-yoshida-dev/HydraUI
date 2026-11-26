# session

## Overview

Editing session: the edits, the draft composed from them and the config applied.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigSession.ts](ConfigSession.ts) | Edits, composition, application, and file reads and edits against one server |
| [ConfigSessionOptions.ts](ConfigSessionOptions.ts) | Initial apply mode |
| [SessionSnapshot.ts](SessionSnapshot.ts) | Immutable state handed to subscribers |
| [RequestState.ts](RequestState.ts) | Progress of the latest compose or apply |
| [FileReadError.ts](FileReadError.ts) | Error of a config file that could not be read |
| [FileEditError.ts](FileEditError.ts) | Error of config file edits that were not saved |

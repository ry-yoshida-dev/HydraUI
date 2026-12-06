# behaviors

## Overview

React hooks: a session and the files read through it, saving the file shown, undo and redo across files, the
explanation shown, popups, panes and their keys, and the zooming and measuring of the structure map. Each hook sits
beside the type of its options or result.

## Components

| Component | Responsibility |
|-----------|----------------|
| [session](session/README.md) | Session connected over WebSocket, and its snapshot |
| [files](files/README.md) | Reading a config file, and noticing changes made elsewhere |
| [saving](saving/README.md) | Saving each change to the file shown as it is made |
| [history](history/README.md) | Undo and redo of the saves of every file of a panel |
| [docs](docs/README.md) | Which explanation of a file is shown |
| [editor](editor/README.md) | Levels, checked rows, changes, final values and focus of the file editor |
| [popups](popups/README.md) | Popups, menus and panes laid over the page |
| [structure](structure/README.md) | Zooming, panning and measuring the structure map |
| [useLatest.ts](useLatest.ts) | Ref holding the value of the latest render |
| [useKeptFor.ts](useKeptFor.ts) | A stateful object kept for as long as its key, such as a session |

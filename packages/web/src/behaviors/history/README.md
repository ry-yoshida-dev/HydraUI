# history

## Overview

One undo and redo history for the saves of every file a panel edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useEditHistory.ts](useEditHistory.ts) | Undo and redo of the saves of every file of a panel, through an `EditHistoryRunner` |
| [EditHistoryHandle.ts](EditHistoryHandle.ts) | Result of `useEditHistory` |

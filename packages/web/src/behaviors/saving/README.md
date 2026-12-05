# saving

## Overview

Saving each change to the file shown as soon as it is made.

## Components

| Component | Responsibility |
|-----------|----------------|
| [useAutoSave.ts](useAutoSave.ts) | Saving each change to the file shown as it is made, through a `FileSaver` kept across files |
| [AutoSave.ts](AutoSave.ts) | Result of `useAutoSave` |
| [useFileSaver.ts](useFileSaver.ts) | The `FileSaver` of a component, kept for as long as its session |

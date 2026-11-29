# explorer

## Overview

The config of a session in one narrow column: the configs loaded or the files of the directory above, the file picked
below. Built from the parts in [structure](../structure/README.md), [files](../files/README.md) and
[editor](../editor/README.md), each usable alone.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ConfigExplorer.tsx](ConfigExplorer.tsx) | Outline switch, structure map or file tree, and the file picked |
| [ConfigExplorerProps.ts](ConfigExplorerProps.ts) | Props of `ConfigExplorer` |
| [ExplorerView.ts](ExplorerView.ts) | Outline shown above the file |
| [ExplorerHeader.tsx](ExplorerHeader.tsx) | Outline switch, undo and redo, filter and connection |
| [ExplorerHeaderProps.ts](ExplorerHeaderProps.ts) | Props of `ExplorerHeader` |
| [UndoControls.tsx](UndoControls.tsx) | Undo and redo buttons, and the list of changes to undo several at once |
| [UndoControlsProps.ts](UndoControlsProps.ts) | Props of `UndoControls` |
| [ConnectionDot.tsx](ConnectionDot.tsx) | Dot telling whether the config server is connected |
| [ConnectionDotProps.ts](ConnectionDotProps.ts) | Props of `ConnectionDot` |

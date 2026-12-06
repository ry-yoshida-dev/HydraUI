# tree

## Overview

Rows of the file tree as shown and where the keyboard moves among them, as in a file manager.

## Components

| Component | Responsibility |
|-----------|----------------|
| [TreeRow.ts](TreeRow.ts) | One row shown, with its depth and place among its directory's entries |
| [visibleTreeRowsOf.ts](visibleTreeRowsOf.ts) | Rows shown, leaving out the entries of folded directories |
| [TreeMove.ts](TreeMove.ts) | What a key pressed on a row does |
| [treeMoveOf.ts](treeMoveOf.ts) | What each key does on a row |
| [visibleTreeRowsOf.test.ts](visibleTreeRowsOf.test.ts), [treeMoveOf.test.ts](treeMoveOf.test.ts) | Tests |

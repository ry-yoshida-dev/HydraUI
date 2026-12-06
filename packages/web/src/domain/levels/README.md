# levels

## Overview

Levels of keys of a file, as the editor shows them one at a time.

## Components

| Component | Responsibility |
|-----------|----------------|
| [LevelAddress.ts](LevelAddress.ts) | A level of keys of a file: the file and the keys leading to it |
| [isSameLevel.ts](isSameLevel.ts) | Whether two addresses name the same level |
| [levelAncestorsOf.ts](levelAncestorsOf.ts) | Levels above the one shown, to jump back to |
| [LevelAncestor.ts](LevelAncestor.ts) | A level above the one shown |
| [isSameLevel.test.ts](isSameLevel.test.ts), [levelAncestorsOf.test.ts](levelAncestorsOf.test.ts) | Tests |

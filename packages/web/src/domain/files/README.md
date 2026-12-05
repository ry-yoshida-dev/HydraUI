# files

## Overview

Paths of config files, the progress of reading a file, what became of a file changed elsewhere, and the lines changed
between two versions of one.

## Components

| Component | Responsibility |
|-----------|----------------|
| [ReadProgress.ts](ReadProgress.ts) | Progress of reading a file's content or text |
| [FilePathParts.ts](FilePathParts.ts) | Folder and name of a file path |
| [splitFilePath.ts](splitFilePath.ts) | Splitting a path into its folder and name |
| [splitFilePath.test.ts](splitFilePath.test.ts) | Tests |
| [diffLines.ts](diffLines.ts) | Lines removed and added between two versions of a file |
| [diffLines.test.ts](diffLines.test.ts) | Tests of the line difference |
| [LineChange.ts](LineChange.ts) | One removed or added line |
| [OutsideChange.ts](OutsideChange.ts) | What became of a file changed elsewhere |

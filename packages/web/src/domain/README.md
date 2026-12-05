# domain

## Overview

Logic and text of the parts in plain TypeScript, without React, each covered by a `*.test.ts` beside it.

## Components

| Component | Responsibility |
|-----------|----------------|
| [labels](labels/README.md) | Text in each language |
| [structure](structure/README.md) | Geometry and dependency roles of the structure map |
| [entries](entries/README.md) | Values of a file's keys as the editor writes them |
| [references](references/README.md) | What a new reference would give |
| [files](files/README.md) | Config file paths, the progress of reading a file, and lines changed between versions |
| [placement](placement/README.md) | Where popups, tooltips and panes go on the screen |
| [filter](filter/README.md) | Matching filter text against keys and file paths |
| [history](history/README.md) | Saves that can be undone and redone |
| [deletion](deletion/README.md) | Rows checked for deletion |
| [levels](levels/README.md) | Levels of keys of a file |
| [docs](docs/README.md) | What an explanation of a file is about, and its Markdown as HTML |

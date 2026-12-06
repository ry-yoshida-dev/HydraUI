# domain

## Overview

Logic and text of the parts in plain TypeScript, without React. Each file of logic is covered by a `*.test.ts` beside
it; files holding only types, and the text of each language, are not.

## Components

| Component | Responsibility |
|-----------|----------------|
| [labels](labels/README.md) | Text in each language |
| [structure](structure/README.md) | Geometry, dependency roles and keyboard moves of the structure map |
| [tree](tree/README.md) | Rows of the file tree as shown and keyboard moves among them |
| [entries](entries/README.md) | Values of a file's keys as the editor writes them |
| [references](references/README.md) | What a new reference would give |
| [files](files/README.md) | Config file paths, reading a file and what became of it elsewhere, and lines changed between versions |
| [placement](placement/README.md) | Where popups, tooltips and panes go on the screen |
| [filter](filter/README.md) | Matching filter text against keys and file paths |
| [menus](menus/README.md) | Moving the focus between the items of a popup menu |
| [sources](sources/README.md) | Loaded configs written in a file |
| [history](history/README.md) | Saves that can be undone and redone |
| [deletion](deletion/README.md) | Rows checked for deletion |
| [levels](levels/README.md) | Levels of keys of a file |
| [keys](keys/README.md) | Shortcuts of the explorer and moving between choices with the arrow keys |
| [connection](connection/README.md) | The connection to the config server in words |
| [docs](docs/README.md) | What an explanation of a file is about, and its Markdown as HTML |

# theme

## Overview

Style sheet of the explorer and its parts, themed through `--hui-*` custom properties on each part's `hui-part` root
in a light scheme only. The sheet is put together from one module per area, in the order the cascade depends on.

## Components

| Component | Responsibility |
|-----------|----------------|
| [partStyleSheet.ts](partStyleSheet.ts) | The whole sheet: the areas below in order |
| [baseStyles.ts](baseStyles.ts) | Theme tokens, resets, and the messages of a part |
| [explorerStyles.ts](explorerStyles.ts) | The explorer's layout and header, filter, undo, connection, notices and marks |
| [structureStyles.ts](structureStyles.ts) | The structure map |
| [fileTreeStyles.ts](fileTreeStyles.ts) | The file tree |
| [sourceStyles.ts](sourceStyles.ts) | A file as it is written, in YAML |
| [controlStyles.ts](controlStyles.ts) | Glyphs, buttons, switches, menus, popovers, marks and tooltips |
| [editorStyles.ts](editorStyles.ts) | The file editor: header, rows, values, the add form and the deletion dialog |
| [docStyles.ts](docStyles.ts) | Explanations, where they open, and their Markdown |
| [PartStyles.tsx](PartStyles.tsx) | Injecting the style sheet once per document |

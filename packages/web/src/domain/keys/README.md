# keys

## Overview

What keys pressed do: the shortcuts of the explorer and moving between choices with the arrow keys.

## Components

| Component | Responsibility |
|-----------|----------------|
| [KeyPress.ts](KeyPress.ts) | Keys of a key press that shortcuts read |
| [ShortcutTarget.ts](ShortcutTarget.ts) | Element a shortcut is pressed in |
| [ExplorerShortcut.ts](ExplorerShortcut.ts) | What a shortcut of the explorer does |
| [shortcutKeyOf.ts](shortcutKeyOf.ts) | Letter of a shortcut in any keyboard layout |
| [isTypingText.ts](isTypingText.ts) | Whether a field undoes its own typing |
| [explorerShortcutOf.ts](explorerShortcutOf.ts) | Shortcut of the explorer a key press makes |
| [segmentIndexAfter.ts](segmentIndexAfter.ts) | Segment of a segmented control a key moves the choice to |
| [shortcutKeyOf.test.ts](shortcutKeyOf.test.ts), [isTypingText.test.ts](isTypingText.test.ts), [explorerShortcutOf.test.ts](explorerShortcutOf.test.ts), [segmentIndexAfter.test.ts](segmentIndexAfter.test.ts) | Tests |

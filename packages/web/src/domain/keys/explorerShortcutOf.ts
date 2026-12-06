import type { ExplorerShortcut } from "./ExplorerShortcut.js";
import { isTypingText } from "./isTypingText.js";
import type { KeyPress } from "./KeyPress.js";
import { shortcutKeyOf } from "./shortcutKeyOf.js";
import type { ShortcutTarget } from "./ShortcutTarget.js";

/**
 * The shortcut of the explorer a key press makes: ⌘F / Ctrl+F filters, ⌘Z / Ctrl+Z undoes, and ⇧⌘Z / Ctrl+Shift+Z /
 * Ctrl+Y redo. Undo and redo are left to a field text is typed in, and nothing is done behind a modal dialog.
 *
 * @param press - The key press.
 * @param target - The element it is pressed in.
 * @returns The shortcut, or undefined where the press makes none.
 */
export function explorerShortcutOf(press: KeyPress, target: ShortcutTarget): ExplorerShortcut | undefined {
  if (!(press.metaKey || press.ctrlKey) || press.altKey || target.isInModal) {
    return undefined;
  }
  const key: string = shortcutKeyOf(press.key, press.code);
  if (key === "f") {
    return "filter";
  }
  const isHistoryKey: boolean = key === "z" || (key === "y" && press.ctrlKey);
  if (!isHistoryKey || isTypingText(target)) {
    return undefined;
  }
  return key === "y" || press.shiftKey ? "redo" : "undo";
}

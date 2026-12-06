import type { ShortcutTarget } from "./ShortcutTarget.js";

/**
 * Whether text is being typed in the element, so that undo and redo belong to it rather than to the panel. A field
 * showing the value as saved, or an empty field adding a list item, marks itself with `data-keeps-undo="false"`.
 *
 * @param target - The element the keys are pressed in.
 * @returns True where the field undoes its own typing.
 */
export function isTypingText(target: ShortcutTarget): boolean {
  return target.isTextField && target.keepsUndo !== "false";
}

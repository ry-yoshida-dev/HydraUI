import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { explorerShortcutOf } from "./explorerShortcutOf.js";
import type { KeyPress } from "./KeyPress.js";
import type { ShortcutTarget } from "./ShortcutTarget.js";

const BUTTON: ShortcutTarget = { isTextField: false, keepsUndo: undefined, isInModal: false };
const TYPING: ShortcutTarget = { isTextField: true, keepsUndo: undefined, isInModal: false };

function press(key: string, modifiers: Partial<KeyPress> = {}): KeyPress {
  return { key, code: `Key${key.toUpperCase()}`, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...modifiers };
}

describe("explorerShortcutOf", () => {
  it("filters with ⌘F or Ctrl+F, even while typing", () => {
    assert.equal(explorerShortcutOf(press("f", { metaKey: true }), BUTTON), "filter");
    assert.equal(explorerShortcutOf(press("f", { ctrlKey: true }), TYPING), "filter");
  });

  it("undoes and redoes outside text being typed", () => {
    assert.equal(explorerShortcutOf(press("z", { metaKey: true }), BUTTON), "undo");
    assert.equal(explorerShortcutOf(press("z", { metaKey: true, shiftKey: true }), BUTTON), "redo");
    assert.equal(explorerShortcutOf(press("y", { ctrlKey: true }), BUTTON), "redo");
    assert.equal(explorerShortcutOf(press("y", { metaKey: true }), BUTTON), undefined);
    assert.equal(explorerShortcutOf(press("z", { metaKey: true }), TYPING), undefined);
  });

  it("does nothing without ⌘ or Ctrl, with Alt, or behind a modal dialog", () => {
    assert.equal(explorerShortcutOf(press("z"), BUTTON), undefined);
    assert.equal(explorerShortcutOf(press("z", { metaKey: true, altKey: true }), BUTTON), undefined);
    assert.equal(explorerShortcutOf(press("z", { metaKey: true }), { ...BUTTON, isInModal: true }), undefined);
    assert.equal(explorerShortcutOf(press("f", { metaKey: true }), { ...BUTTON, isInModal: true }), undefined);
  });
});

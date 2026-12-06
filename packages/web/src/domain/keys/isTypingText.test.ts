import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isTypingText } from "./isTypingText.js";

describe("isTypingText", () => {
  it("leaves undo to a text field unless it marks itself as showing the saved value", () => {
    assert.equal(isTypingText({ isTextField: true, keepsUndo: undefined, isInModal: false }), true);
    assert.equal(isTypingText({ isTextField: true, keepsUndo: "true", isInModal: false }), true);
    assert.equal(isTypingText({ isTextField: true, keepsUndo: "false", isInModal: false }), false);
  });

  it("does not count elements text is not typed into", () => {
    assert.equal(isTypingText({ isTextField: false, keepsUndo: undefined, isInModal: false }), false);
  });
});

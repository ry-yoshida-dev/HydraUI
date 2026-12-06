import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shortcutKeyOf } from "./shortcutKeyOf.js";

describe("shortcutKeyOf", () => {
  it("takes the letter typed, in lowercase", () => {
    assert.equal(shortcutKeyOf("Z", "KeyZ"), "z");
    assert.equal(shortcutKeyOf("f", "KeyF"), "f");
  });

  it("names the key by its code where the layout types another letter", () => {
    assert.equal(shortcutKeyOf("я", "KeyZ"), "z");
  });

  it("keeps keys that are not letters", () => {
    assert.equal(shortcutKeyOf("Enter", "Enter"), "enter");
  });
});

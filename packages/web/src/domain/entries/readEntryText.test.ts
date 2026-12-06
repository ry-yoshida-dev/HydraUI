import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readEntryText } from "./readEntryText.js";

describe("readEntryText", () => {
  it("gives a key with no value the type its text reads as, and leaves it with empty text", () => {
    assert.deepEqual(readEntryText("8", "null", true), { kind: "value", type: "integer", value: 8 });
    assert.deepEqual(readEntryText("weights.pt", "string", true), { kind: "value", type: "string", value: "weights.pt" });
    assert.deepEqual(readEntryText("${a}", "string", true), { kind: "value", type: "string", value: "${a}" });
    assert.deepEqual(readEntryText("", "null", true), { kind: "nothing" });
    assert.deepEqual(readEntryText(" ", "string", true), { kind: "nothing" });
  });

  it("empties numbers to null but keeps an empty string", () => {
    assert.deepEqual(readEntryText("", "integer", false), { kind: "value", type: "null", value: null });
    assert.deepEqual(readEntryText("", "float", false), { kind: "value", type: "null", value: null });
    assert.deepEqual(readEntryText("", "string", false), { kind: "value", type: "string", value: "" });
  });

  it("reads other text as the key's type", () => {
    assert.deepEqual(readEntryText("12", "integer", false), { kind: "value", type: "integer", value: 12 });
    assert.deepEqual(readEntryText("abc", "integer", false), { kind: "invalid" });
    assert.deepEqual(readEntryText("12", "string", false), { kind: "value", type: "string", value: "12" });
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { inlineValueOf } from "./inlineValueOf.js";

describe("inlineValueOf", () => {
  it("writes a list in brackets and anything else inline", () => {
    assert.equal(inlineValueOf([1, 2]), "[1, 2]");
    assert.equal(inlineValueOf({ a: 1, b: [2] }), "a: 1, b: 2");
    assert.equal(inlineValueOf("resnet"), "resnet");
    assert.equal(inlineValueOf(null), "null");
  });
});

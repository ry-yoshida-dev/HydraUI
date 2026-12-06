import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { freeEntryTypeOf } from "./freeEntryTypeOf.js";

describe("freeEntryTypeOf", () => {
  it("reads the type as inferEntryType does, empty text being null and an interpolation a string", () => {
    assert.equal(freeEntryTypeOf(""), "null");
    assert.equal(freeEntryTypeOf("  "), "null");
    assert.equal(freeEntryTypeOf("8"), "integer");
    assert.equal(freeEntryTypeOf("0.5"), "float");
    assert.equal(freeEntryTypeOf("true"), "boolean");
    assert.equal(freeEntryTypeOf("[1, 2]"), "list");
    assert.equal(freeEntryTypeOf("yolo"), "string");
    assert.equal(freeEntryTypeOf("${model.width}"), "string");
    assert.equal(freeEntryTypeOf("[${a}]"), "string");
  });
});

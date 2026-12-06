import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fitsNewEntryType } from "./fitsNewEntryType.js";

describe("fitsNewEntryType", () => {
  it("lets only no value be a key holding keys", () => {
    assert.equal(fitsNewEntryType("", "mapping"), true);
    assert.equal(fitsNewEntryType("  ", "mapping"), true);
    assert.equal(fitsNewEntryType("1", "mapping"), false);
  });

  it("fits other types as the value reads", () => {
    assert.equal(fitsNewEntryType("8", "integer"), true);
    assert.equal(fitsNewEntryType("x", "integer"), false);
    assert.equal(fitsNewEntryType("8", "string"), true);
  });
});

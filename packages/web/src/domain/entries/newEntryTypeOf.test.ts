import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { newEntryTypeOf } from "./newEntryTypeOf.js";

describe("newEntryTypeOf", () => {
  it("follows what the value reads as until another type it fits is chosen", () => {
    assert.equal(newEntryTypeOf({ key: "a", valueText: "8", chosenType: undefined }), "integer");
    assert.equal(newEntryTypeOf({ key: "a", valueText: "8", chosenType: "string" }), "string");
    assert.equal(newEntryTypeOf({ key: "a", valueText: "x", chosenType: "integer" }), "string");
  });
});

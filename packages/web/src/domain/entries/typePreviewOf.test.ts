import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { typePreviewOf } from "./typePreviewOf.js";

describe("typePreviewOf", () => {
  it("quotes a string, doubling its quotes, and names an empty one", () => {
    assert.equal(typePreviewOf("8", "string", "empty"), "'8'");
    assert.equal(typePreviewOf("it's", "string", "empty"), "'it''s'");
    assert.equal(typePreviewOf("", "string", "empty"), "empty");
  });

  it("writes null as null and other values as they are edited", () => {
    assert.equal(typePreviewOf(null, "integer", "empty"), "null");
    assert.equal(typePreviewOf(3, "float", "empty"), "3.0");
    assert.equal(typePreviewOf(true, "boolean", "empty"), "true");
  });
});

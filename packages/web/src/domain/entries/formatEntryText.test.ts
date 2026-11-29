import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatEntryText } from "./formatEntryText.js";

describe("formatEntryText", () => {
  it("keeps a decimal on whole floats, so they still read as floats", () => {
    assert.equal(formatEntryText(3, "float"), "3.0");
    assert.equal(formatEntryText(0.25, "float"), "0.25");
    assert.equal(formatEntryText(3, "integer"), "3");
  });

  it("writes strings as they are and other values as JSON", () => {
    assert.equal(formatEntryText("${model.lr}", "string"), "${model.lr}");
    assert.equal(formatEntryText(["a", 1], "list"), '["a",1]');
    assert.equal(formatEntryText(true, "boolean"), "true");
  });
});

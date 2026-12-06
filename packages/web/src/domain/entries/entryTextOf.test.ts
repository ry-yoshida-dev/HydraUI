import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { entryTextOf } from "./entryTextOf.js";

describe("entryTextOf", () => {
  it("shows nothing for null and ???, and other values as they are edited", () => {
    assert.equal(entryTextOf(null, "null"), "");
    assert.equal(entryTextOf("???", "string"), "");
    assert.equal(entryTextOf(3, "float"), "3.0");
    assert.equal(entryTextOf("${a}", "string"), "${a}");
  });
});

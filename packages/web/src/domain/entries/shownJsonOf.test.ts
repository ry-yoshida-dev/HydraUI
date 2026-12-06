import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shownJsonOf } from "./shownJsonOf.js";

describe("shownJsonOf", () => {
  it("shows written values as the mark beside a key tells them", () => {
    assert.equal(shownJsonOf("???", false, "Empty"), "???");
    assert.equal(shownJsonOf(640, false, "Empty"), "640");
    assert.equal(shownJsonOf(null, false, "Empty"), "Empty");
    assert.equal(shownJsonOf(2, true, "Empty"), "2.0");
    assert.equal(shownJsonOf([1, 2], false, "Empty"), "[1, 2]");
  });
});

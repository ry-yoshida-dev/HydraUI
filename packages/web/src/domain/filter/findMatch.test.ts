import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { findMatch } from "./findMatch.js";

describe("findMatch", () => {
  it("finds the first match ignoring case and surrounding blanks", () => {
    assert.deepEqual(findMatch("Detector/YOLO.yaml", " yolo "), { start: 9, end: 13 });
    assert.equal(findMatch("detector", "x"), undefined);
    assert.equal(findMatch("detector", "  "), undefined);
  });
});

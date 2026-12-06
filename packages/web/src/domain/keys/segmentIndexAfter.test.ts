import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { segmentIndexAfter } from "./segmentIndexAfter.js";

describe("segmentIndexAfter", () => {
  it("moves to the next or previous segment, going round at the ends", () => {
    assert.equal(segmentIndexAfter("ArrowRight", [false, false, false], 0), 1);
    assert.equal(segmentIndexAfter("ArrowDown", [false, false, false], 2), 0);
    assert.equal(segmentIndexAfter("ArrowLeft", [false, false, false], 0), 2);
  });

  it("passes over disabled segments", () => {
    assert.equal(segmentIndexAfter("ArrowRight", [false, true, false], 0), 2);
    assert.equal(segmentIndexAfter("Home", [true, false, false], 2), 1);
    assert.equal(segmentIndexAfter("End", [false, false, true], 0), 1);
  });

  it("moves nothing for other keys or when every segment is disabled", () => {
    assert.equal(segmentIndexAfter("Enter", [false, false], 0), undefined);
    assert.equal(segmentIndexAfter("ArrowRight", [true, true], 0), undefined);
  });
});

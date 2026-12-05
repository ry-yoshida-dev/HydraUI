import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { wheelZoomFactor } from "./wheelZoomFactor.js";

describe("wheelZoomFactor", () => {
  it("zooms in when scrolling up and out when scrolling down", () => {
    assert.ok(wheelZoomFactor(-100, "pixel", false, 300) > 1);
    assert.ok(wheelZoomFactor(100, "pixel", false, 300) < 1);
    assert.equal(wheelZoomFactor(0, "pixel", false, 300), 1);
  });

  it("counts lines and pages in pixels", () => {
    assert.equal(wheelZoomFactor(1, "line", false, 300), wheelZoomFactor(16, "pixel", false, 300));
    assert.equal(wheelZoomFactor(1, "page", false, 300), wheelZoomFactor(300, "pixel", false, 300));
  });

  it("zooms faster per pixel for a pinch", () => {
    assert.ok(wheelZoomFactor(10, "pixel", true, 300) < wheelZoomFactor(10, "pixel", false, 300));
  });
});

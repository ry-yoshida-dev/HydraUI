import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fitView } from "./fitView.js";
import { MAX_SCALE, MIN_SCALE, zoomView } from "./zoomView.js";

describe("zoomView", () => {
  it("keeps the point under the pointer in place", () => {
    assert.deepEqual(zoomView({ scale: 1, x: 0, y: 0 }, 2, 100, 50), { scale: 2, x: -100, y: -50 });
  });

  it("stays within the zoom limits", () => {
    assert.equal(zoomView({ scale: 1, x: 0, y: 0 }, 100, 0, 0).scale, MAX_SCALE);
    assert.equal(zoomView({ scale: 1, x: 0, y: 0 }, 0.01, 0, 0).scale, MIN_SCALE);
  });

  it("rejects factors that are not positive", () => {
    assert.throws(() => zoomView({ scale: 1, x: 0, y: 0 }, 0, 0, 0), RangeError);
  });
});

describe("fitView", () => {
  it("shrinks large content to fit and centers it", () => {
    assert.deepEqual(fitView(400, 300, 800, 300), { scale: 0.5, x: 0, y: 75 });
  });

  it("does not zoom small content above its own size", () => {
    assert.deepEqual(fitView(400, 300, 200, 100), { scale: 1, x: 100, y: 100 });
  });

  it("rejects empty content", () => {
    assert.throws(() => fitView(400, 300, 0, 100), RangeError);
  });
});

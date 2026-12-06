import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MIN_SCALE, zoomView } from "./zoomView.js";

describe("zoomView", () => {
  it("keeps the point under the pointer in place", () => {
    assert.deepEqual(zoomView({ scale: 1, x: 0, y: 0 }, 2, 100, 50), { scale: 2, x: -100, y: -50 });
  });

  it("stays within the zoom limits", () => {
    assert.equal(zoomView({ scale: 1, x: 0, y: 0 }, 100, 0, 0).scale, 2.5);
    assert.equal(zoomView({ scale: 1, x: 0, y: 0 }, 0.01, 0, 0).scale, MIN_SCALE);
  });

  it("rejects factors that are not positive", () => {
    assert.throws(() => zoomView({ scale: 1, x: 0, y: 0 }, 0, 0, 0), RangeError);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fitView } from "./fitView.js";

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

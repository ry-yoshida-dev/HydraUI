import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { panView } from "./panView.js";

describe("panView", () => {
  it("moves the content and keeps the zoom", () => {
    assert.deepEqual(panView({ scale: 2, x: 10, y: 20 }, -5, 15), { scale: 2, x: 5, y: 35 });
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSameBounds } from "./isSameBounds.js";

describe("isSameBounds", () => {
  it("compares every edge and size", () => {
    assert.equal(isSameBounds({ left: 1, top: 2, width: 3, height: 4 }, { left: 1, top: 2, width: 3, height: 4 }), true);
    assert.equal(isSameBounds({ left: 1, top: 2, width: 3, height: 4 }, { left: 1, top: 2, width: 3, height: 5 }), false);
  });
});

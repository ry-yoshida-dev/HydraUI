import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { nodeBoxOf } from "./nodeBoxOf.js";

describe("nodeBoxOf", () => {
  it("measures from the container at its own size", () => {
    assert.deepEqual(nodeBoxOf({ left: 60, top: 40, width: 50, height: 20 }, { left: 10, top: 20, width: 500, height: 500 }, 0.5), {
      x: 100,
      y: 40,
      width: 100,
      height: 40,
    });
  });

  it("rejects a scale that is not positive", () => {
    assert.throws(() => nodeBoxOf({ left: 0, top: 0, width: 1, height: 1 }, { left: 0, top: 0, width: 1, height: 1 }, 0), RangeError);
  });
});

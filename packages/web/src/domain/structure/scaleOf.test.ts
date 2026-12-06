import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { scaleOf } from "./scaleOf.js";

describe("scaleOf", () => {
  it("divides the drawn width by the layout width", () => {
    assert.equal(scaleOf(200, 400), 0.5);
  });

  it("takes 1 for a container with no width", () => {
    assert.equal(scaleOf(0, 0), 1);
    assert.equal(scaleOf(100, 0), 1);
  });
});

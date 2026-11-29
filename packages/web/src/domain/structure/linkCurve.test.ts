import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { linkCurve } from "./linkCurve.js";

describe("linkCurve", () => {
  it("joins the facing sides of boxes side by side", () => {
    const left = { x: 0, y: 0, width: 100, height: 40 };
    const right = { x: 140, y: 60, width: 100, height: 40 };
    assert.equal(linkCurve(left, right), "M 100 20 C 120 20 120 80 140 80");
    assert.equal(linkCurve(right, left), "M 140 80 C 120 80 120 20 100 20");
  });

  it("arcs out to the left of boxes in one column, farther for boxes farther apart", () => {
    const top = { x: 20, y: 0, width: 100, height: 40 };
    const near = { x: 20, y: 60, width: 100, height: 40 };
    const far = { x: 20, y: 600, width: 100, height: 40 };
    assert.equal(linkCurve(top, near), "M 20 20 C -2 20 -2 80 20 80");
    assert.equal(linkCurve(top, far), "M 20 20 C -28 20 -28 620 20 620");
  });
});

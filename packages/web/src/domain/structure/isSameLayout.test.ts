import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSameLayout } from "./isSameLayout.js";

const BOX = { x: 10, y: 20, width: 120, height: 40 };

describe("isSameLayout", () => {
  it("ignores sub-pixel differences", () => {
    assert.equal(isSameLayout(new Map([["a", BOX]]), new Map([["a", { ...BOX, x: 10.4, height: 39.6 }]])), true);
  });

  it("tells moved boxes and different paths apart", () => {
    assert.equal(isSameLayout(new Map([["a", BOX]]), new Map([["a", { ...BOX, y: 21 }]])), false);
    assert.equal(isSameLayout(new Map([["a", BOX]]), new Map([["b", BOX]])), false);
    assert.equal(isSameLayout(new Map([["a", BOX]]), new Map()), false);
  });
});

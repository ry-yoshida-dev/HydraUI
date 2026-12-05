import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placeNextTo } from "./placeNextTo.js";

const ANCHOR = { left: 100, top: 50, width: 40, height: 20 };

describe("placeNextTo", () => {
  it("puts the popup below, left edges together, right edges together or centered", () => {
    assert.equal(placeNextTo(ANCHOR, { width: 60, height: 30 }, 800, 600, "start", 4).left, 100);
    assert.deepEqual(placeNextTo(ANCHOR, { width: 60, height: 30 }, 800, 600, "end", 4), { left: 80, top: 74 });
    assert.deepEqual(placeNextTo(ANCHOR, { width: 60, height: 30 }, 800, 600, "center", 6), { left: 90, top: 76 });
  });

  it("keeps the popup inside the viewport horizontally", () => {
    assert.equal(placeNextTo(ANCHOR, { width: 200, height: 30 }, 800, 600, "end", 4).left, 8);
    assert.equal(placeNextTo({ ...ANCHOR, left: 760 }, { width: 100, height: 30 }, 800, 600, "center", 4).left, 692);
  });

  it("goes above where the room below is too short, never past the top", () => {
    assert.equal(placeNextTo({ ...ANCHOR, top: 500 }, { width: 60, height: 100 }, 800, 600, "end", 4).top, 396);
    assert.equal(placeNextTo({ ...ANCHOR, top: 20 }, { width: 60, height: 590 }, 800, 600, "end", 4).top, 8);
  });
});

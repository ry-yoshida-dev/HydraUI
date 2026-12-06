import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { moveListItem } from "./moveListItem.js";

describe("moveListItem", () => {
  it("moves one item, keeping the order of the others", () => {
    assert.deepEqual(moveListItem(["a", "b", "c", "d"], 0, 2), ["b", "c", "a", "d"]);
    assert.deepEqual(moveListItem(["a", "b", "c", "d"], 3, 1), ["a", "d", "b", "c"]);
    assert.deepEqual(moveListItem(["a", null, 3], 1, 1), ["a", null, 3]);
  });

  it("refuses indexes that are not of an item", () => {
    assert.throws(() => moveListItem(["a", "b"], 0, 2), RangeError);
    assert.throws(() => moveListItem(["a", "b"], -1, 0), RangeError);
    assert.throws(() => moveListItem(["a", "b"], 0.5, 1), RangeError);
  });
});

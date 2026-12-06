import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { menuIndexOf } from "./menuIndexOf.js";

describe("menuIndexOf", () => {
  it("moves to the next and previous items", () => {
    assert.equal(menuIndexOf("next", 1, 4, false), 2);
    assert.equal(menuIndexOf("previous", 1, 4, false), 0);
  });

  it("starts from the first going down and the last going up when no item is focused", () => {
    assert.equal(menuIndexOf("next", -1, 4, true), 0);
    assert.equal(menuIndexOf("previous", -1, 4, true), 3);
    assert.equal(menuIndexOf("next", -1, 4, false), 0);
    assert.equal(menuIndexOf("previous", -1, 4, false), 3);
  });

  it("goes round past an end when wrapping and stays there otherwise", () => {
    assert.equal(menuIndexOf("next", 3, 4, true), 0);
    assert.equal(menuIndexOf("previous", 0, 4, true), 3);
    assert.equal(menuIndexOf("next", 3, 4, false), 3);
    assert.equal(menuIndexOf("previous", 0, 4, false), 0);
  });

  it("goes to the first and last items", () => {
    assert.equal(menuIndexOf("first", 2, 4, false), 0);
    assert.equal(menuIndexOf("last", -1, 4, false), 3);
  });

  it("goes nowhere in a menu with no items", () => {
    assert.equal(menuIndexOf("next", -1, 0, true), undefined);
  });

  it("rejects a count or an index that cannot be", () => {
    assert.throws(() => menuIndexOf("next", 0, -1, true), RangeError);
    assert.throws(() => menuIndexOf("next", 4, 4, true), RangeError);
    assert.throws(() => menuIndexOf("next", -2, 4, true), RangeError);
  });
});

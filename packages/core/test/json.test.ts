import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isFiniteJson } from "../src/json/isFiniteJson.js";
import { jsonEquals } from "../src/json/jsonEquals.js";

describe("jsonEquals", () => {
  it("compares structurally", () => {
    assert.equal(jsonEquals({ a: [1, { b: null }] }, { a: [1, { b: null }] }), true);
    assert.equal(jsonEquals({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
    assert.equal(jsonEquals([1, 2], [2, 1]), false);
    assert.equal(jsonEquals({ a: 1 }, { a: 1, b: 2 }), false);
    assert.equal(jsonEquals([], {}), false);
    assert.equal(jsonEquals(undefined, null), false);
  });
});

describe("isFiniteJson", () => {
  it("finds numbers JSON text cannot hold at any depth", () => {
    assert.equal(isFiniteJson({ a: [1, { b: -2.5 }], c: "NaN", d: null, e: true }), true);
    assert.equal(isFiniteJson(Number.NaN), false);
    assert.equal(isFiniteJson([1, [Number.POSITIVE_INFINITY]]), false);
    assert.equal(isFiniteJson({ a: { b: Number.NEGATIVE_INFINITY } }), false);
  });
});

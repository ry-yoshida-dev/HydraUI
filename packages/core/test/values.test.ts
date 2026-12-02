import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { jsonEquals } from "../src/json/jsonEquals.js";
import { stepNumber } from "../src/values/stepNumber.js";

describe("stepNumber", () => {
  it("steps integers by one, or ten when coarse", () => {
    assert.equal(stepNumber(30, 1, "integer", false), 31);
    assert.equal(stepNumber(30, -1, "integer", true), 20);
  });

  it("steps floats by a tenth of their magnitude", () => {
    assert.equal(stepNumber(0.001, 1, "float", false), 0.0011);
    assert.equal(stepNumber(0.5, -1, "float", false), 0.49);
    assert.equal(stepNumber(30, 1, "float", false), 31);
    assert.equal(stepNumber(0, 1, "float", false), 0.1);
    assert.equal(stepNumber(0.1, 1, "float", true), 0.2);
  });

  it("refuses numbers that are not finite", () => {
    assert.throws(() => stepNumber(Number.NaN, 1, "float", false), RangeError);
    assert.throws(() => stepNumber(Number.POSITIVE_INFINITY, -1, "float", false), RangeError);
  });
});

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

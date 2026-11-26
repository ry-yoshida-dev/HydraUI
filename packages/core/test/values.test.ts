import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { countSelectionDifferences } from "../src/document/countSelectionDifferences.js";
import { jsonEquals } from "../src/json/jsonEquals.js";
import { stepNumber } from "../src/values/stepNumber.js";
import { ValueText } from "../src/values/ValueText.js";

const TEXT: ValueText = new ValueText();

describe("ValueText", () => {
  it("writes strings as they are and everything else as spaced JSON", () => {
    assert.equal(TEXT.format("a b"), "a b");
    assert.equal(TEXT.format(0.001), "0.001");
    assert.equal(TEXT.format(null), "null");
    assert.equal(TEXT.format([0, "a", [true]]), '[0, "a", [true]]');
    assert.equal(TEXT.format({ k: 1 }), '{"k": 1}');
    assert.equal(TEXT.format(0, "float"), "0.0");
    assert.equal(TEXT.format(3, "integer"), "3");
  });

  it("reads finite numbers only", () => {
    assert.deepEqual(TEXT.parse(" 1e-4 ", "float"), { isValid: true, value: 0.0001 });
    assert.deepEqual(TEXT.parse("3", "integer"), { isValid: true, value: 3 });
    assert.equal(TEXT.parse("", "float").isValid, false);
    assert.equal(TEXT.parse("abc", "integer").isValid, false);
    assert.equal(TEXT.parse("Infinity", "float").isValid, false);
    assert.deepEqual(TEXT.parse("abc", "integer"), { isValid: false, expected: "number" });
    assert.deepEqual(TEXT.parse("yes", "boolean"), { isValid: false, expected: "boolean" });
    assert.deepEqual(TEXT.parse("{}", "list"), { isValid: false, expected: "list" });
  });

  it("reads lists as JSON", () => {
    assert.deepEqual(TEXT.parse("[0, 1]", "list"), { isValid: true, value: [0, 1] });
    assert.equal(TEXT.parse("0, 1", "list").isValid, false);
    assert.equal(TEXT.parse('{"a": 1}', "list").isValid, false);
  });

  it("reads untyped values as JSON, falling back to text", () => {
    assert.deepEqual(TEXT.parse("12", "any"), { isValid: true, value: 12 });
    assert.deepEqual(TEXT.parse("null", "any"), { isValid: true, value: null });
    assert.deepEqual(TEXT.parse("ckpt/last.pt", "any"), { isValid: true, value: "ckpt/last.pt" });
  });

  it("keeps strings that look like numbers as strings", () => {
    assert.deepEqual(TEXT.parse("32", "string"), { isValid: true, value: "32" });
  });

  it("reads booleans", () => {
    assert.deepEqual(TEXT.parse("True", "boolean"), { isValid: true, value: true });
    assert.equal(TEXT.parse("yes", "boolean").isValid, false);
  });
});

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

describe("countSelectionDifferences", () => {
  it("counts each group and value edited differently", () => {
    assert.equal(countSelectionDifferences({ groups: {}, values: {} }, { groups: {}, values: {} }), 0);
    assert.equal(
      countSelectionDifferences(
        { groups: { model: "vit", optimizer: null }, values: { lr: 0.1, seed: 1 } },
        { groups: { model: "vit" }, values: { lr: 0.2, seed: 1, depth: 3 } },
      ),
      3,
    );
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { convertEntryValue } from "../src/content/convertEntryValue.js";
import type { EntryValueParseResult } from "../src/content/EntryValueParseResult.js";
import { formatEntryText } from "../src/content/formatEntryText.js";
import { parseEntryValue } from "../src/content/parseEntryValue.js";
import type { JsonValue } from "../src/json/JsonValue.js";
import { isInterpolation, isMissingValue } from "../src/content/untypedValues.js";

describe("formatEntryText", () => {
  it("keeps a decimal on whole floats, so they still read as floats", () => {
    assert.equal(formatEntryText(3, "float"), "3.0");
    assert.equal(formatEntryText(0.25, "float"), "0.25");
    assert.equal(formatEntryText(3, "integer"), "3");
  });

  it("writes strings as they are, null as nothing and other scalars as JSON", () => {
    assert.equal(formatEntryText("${model.lr}", "string"), "${model.lr}");
    assert.equal(formatEntryText(true, "boolean"), "true");
    assert.equal(formatEntryText(null, "null"), "");
  });

  it("writes lists as flow sequences that read back as the same items", () => {
    const list = ["a", 1, "b, c", "2", null, true];
    const text: string = formatEntryText(list, "list");
    assert.equal(text, '[a, 1, "b, c", "2", null, true]');
    assert.deepEqual(parseEntryValue(text, "list"), { isValid: true, value: list });
    assert.equal(formatEntryText([], "list"), "[]");
  });

  it("quotes blank and space-padded list items so they read back", () => {
    for (const list of [["a", ""], [""], [" b ", "c"]]) {
      assert.deepEqual(parseEntryValue(formatEntryText(list, "list"), "list"), { isValid: true, value: list });
    }
  });

  it("writes infinite and not-a-number floats as YAML does", () => {
    assert.equal(formatEntryText("Infinity", "float"), ".inf");
    assert.equal(formatEntryText("-Infinity", "float"), "-.inf");
    assert.equal(formatEntryText("NaN", "float"), ".nan");
    assert.equal(formatEntryText("NaN", "string"), "NaN");
  });
});

describe("convertEntryValue", () => {
  const valid = (value: JsonValue): EntryValueParseResult => ({ isValid: true, value });
  const INVALID: EntryValueParseResult = { isValid: false };

  it("reads strings as the type they are written as", () => {
    assert.deepEqual(convertEntryValue("8", "string", "integer"), valid(8));
    assert.deepEqual(convertEntryValue("8.0", "string", "integer"), valid(8));
    assert.deepEqual(convertEntryValue("8.5", "string", "integer"), INVALID);
    assert.deepEqual(convertEntryValue("8", "string", "float"), valid(8));
    assert.deepEqual(convertEntryValue(".inf", "string", "float"), valid("Infinity"));
    assert.deepEqual(convertEntryValue("-.Inf", "string", "float"), valid("-Infinity"));
    assert.deepEqual(convertEntryValue(".NaN", "string", "float"), valid("NaN"));
    assert.deepEqual(convertEntryValue(".NAN", "string", "float"), valid("NaN"));
    assert.deepEqual(convertEntryValue(".Nan", "string", "float"), INVALID);
    assert.deepEqual(convertEntryValue("-.nan", "string", "float"), INVALID);
    assert.deepEqual(convertEntryValue("True", "string", "boolean"), valid(true));
    assert.deepEqual(convertEntryValue("yolo", "string", "boolean"), INVALID);
    assert.deepEqual(convertEntryValue("8", "string", "list"), valid([8]));
    assert.deepEqual(convertEntryValue("a, b", "string", "list"), valid(["a", "b"]));
    assert.deepEqual(convertEntryValue("", "string", "list"), valid([]));
  });

  it("writes any value as a string that reads back as it", () => {
    assert.deepEqual(convertEntryValue(8, "integer", "string"), valid("8"));
    assert.deepEqual(convertEntryValue(8, "float", "string"), valid("8.0"));
    assert.deepEqual(convertEntryValue(false, "boolean", "string"), valid("false"));
    assert.deepEqual(convertEntryValue(null, "null", "string"), valid(""));
    assert.deepEqual(convertEntryValue([1, "a"], "list", "string"), valid("[1, a]"));
  });

  it("turns numbers into each other only when nothing is lost", () => {
    assert.deepEqual(convertEntryValue(8, "integer", "float"), valid(8));
    assert.deepEqual(convertEntryValue(8, "float", "integer"), valid(8));
    assert.deepEqual(convertEntryValue(0.25, "float", "integer"), INVALID);
    assert.deepEqual(convertEntryValue("Infinity", "float", "integer"), INVALID);
    assert.deepEqual(convertEntryValue(true, "boolean", "integer"), INVALID);
    assert.deepEqual(convertEntryValue(8, "integer", "boolean"), INVALID);
    assert.deepEqual(convertEntryValue(null, "null", "integer"), INVALID);
    assert.deepEqual(convertEntryValue([8], "list", "integer"), INVALID);
  });

  it("makes lists of scalars and of nothing, and empties anything", () => {
    assert.deepEqual(convertEntryValue(8, "integer", "list"), valid([8]));
    assert.deepEqual(convertEntryValue(true, "boolean", "list"), valid([true]));
    assert.deepEqual(convertEntryValue(null, "null", "list"), valid([]));
    assert.deepEqual(convertEntryValue("NaN", "float", "list"), INVALID);
    assert.deepEqual(convertEntryValue([1, 2], "list", "null"), valid(null));
    assert.deepEqual(convertEntryValue("x", "string", "null"), valid(null));
  });

  it("refuses values that are not of the type they are said to be", () => {
    assert.throws(() => convertEntryValue("8", "integer", "string"), TypeError);
  });
});

describe("untyped values", () => {
  it("tells interpolations, escaped ones aside", () => {
    assert.equal(isInterpolation("${model.width}"), true);
    assert.equal(isInterpolation("out/${name}"), true);
    assert.equal(isInterpolation("\\${literal}"), false);
    assert.equal(isInterpolation("plain"), false);
    assert.equal(isInterpolation(3), false);
  });

  it("tells missing values", () => {
    assert.equal(isMissingValue("???"), true);
    assert.equal(isMissingValue("??"), false);
    assert.equal(isMissingValue(null), false);
  });
});

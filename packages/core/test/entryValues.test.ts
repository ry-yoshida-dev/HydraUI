import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { convertEntryValue } from "../src/content/convertEntryValue.js";
import type { EntryValueParseResult } from "../src/content/EntryValueParseResult.js";
import { formatEntryText } from "../src/content/formatEntryText.js";
import { formatListItem } from "../src/content/formatListItem.js";
import { fitsEntryType } from "../src/content/fitsEntryType.js";
import { inferEntryType } from "../src/content/inferEntryType.js";
import { hasOpenQuote, parseEntryValue, parseListItem } from "../src/content/parseEntryValue.js";
import { stepNumber } from "../src/content/stepNumber.js";
import type { JsonValue } from "../src/json/JsonValue.js";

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

describe("formatListItem", () => {
  it("writes an item as text that reads back as the same item", () => {
    const items: readonly JsonValue[] = ["person", "001", "true", "a, b", " padded", "", 3, 0.5, true, null];
    for (const item of items) {
      const read: EntryValueParseResult = parseListItem(formatListItem(item));
      assert.deepEqual(read, { isValid: true, value: item });
    }
  });

  it("leaves plain strings unquoted and quotes the rest", () => {
    assert.equal(formatListItem("person"), "person");
    assert.equal(formatListItem("001"), '"001"');
    assert.equal(formatListItem(3), "3");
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

describe("parseEntryValue", () => {
  it("reads values of each type", () => {
    assert.deepEqual(parseEntryValue(" 12 ", "integer"), { isValid: true, value: 12 });
    assert.deepEqual(parseEntryValue("1.5", "integer"), { isValid: false });
    assert.deepEqual(parseEntryValue("1e-3", "float"), { isValid: true, value: 0.001 });
    assert.deepEqual(parseEntryValue(".inf", "float"), { isValid: true, value: "Infinity" });
    assert.deepEqual(parseEntryValue("-.Inf", "float"), { isValid: true, value: "-Infinity" });
    assert.deepEqual(parseEntryValue(".NAN", "float"), { isValid: true, value: "NaN" });
    assert.deepEqual(parseEntryValue(".iNf", "float"), { isValid: false });
    assert.deepEqual(parseEntryValue("", "float"), { isValid: false });
    assert.deepEqual(parseEntryValue("True", "boolean"), { isValid: true, value: true });
    assert.deepEqual(parseEntryValue("yes", "boolean"), { isValid: false });
    assert.deepEqual(parseEntryValue(" a ", "string"), { isValid: true, value: " a " });
    assert.deepEqual(parseEntryValue("anything", "null"), { isValid: true, value: null });
    assert.deepEqual(parseEntryValue("12345678901234567891", "integer"), { isValid: false });
    assert.deepEqual(parseEntryValue("0x10", "float"), { isValid: false });
    assert.deepEqual(parseEntryValue("1e999", "float"), { isValid: false });
    assert.deepEqual(parseEntryValue("tRUE", "boolean"), { isValid: false });
  });

  it("reads lists as items separated by commas, in brackets or not", () => {
    assert.deepEqual(parseEntryValue("person, 3, true", "list"), { isValid: true, value: ["person", 3, true] });
    assert.deepEqual(parseEntryValue("", "list"), { isValid: true, value: [] });
    assert.deepEqual(parseEntryValue("[]", "list"), { isValid: true, value: [] });
    assert.deepEqual(parseEntryValue('["a", 1, null]', "list"), { isValid: true, value: ["a", 1, null] });
    assert.deepEqual(parseEntryValue("[resnet, vit]", "list"), { isValid: true, value: ["resnet", "vit"] });
    assert.deepEqual(parseEntryValue('[{"a": 1}]', "list"), { isValid: false });
    assert.deepEqual(parseEntryValue("[1, ", "list"), { isValid: false });
    assert.deepEqual(parseEntryValue("1, 12345678901234567891", "list"), { isValid: false });
  });

  it("keeps quoted list items as strings as written", () => {
    assert.deepEqual(parseEntryValue("\"001\", \"a, b\", 'it''s'", "list"), { isValid: true, value: ["001", "a, b", "it's"] });
    assert.deepEqual(parseEntryValue("don't, x", "list"), { isValid: true, value: ["don't", "x"] });
    assert.deepEqual(parseEntryValue('"a', "list"), { isValid: false });
  });

  it("reads one list item", () => {
    assert.deepEqual(parseListItem(" 0.5 "), { isValid: true, value: 0.5 });
    assert.deepEqual(parseListItem("car"), { isValid: true, value: "car" });
    assert.deepEqual(parseListItem('"1"'), { isValid: true, value: "1" });
    assert.deepEqual(parseListItem("~"), { isValid: true, value: null });
    assert.deepEqual(parseListItem("0x10"), { isValid: true, value: "0x10" });
    assert.deepEqual(parseListItem("1e999"), { isValid: false });
    assert.deepEqual(parseListItem('"a'), { isValid: false });
    assert.equal(hasOpenQuote('"a, b'), true);
    assert.equal(hasOpenQuote('"a, b"'), false);
    assert.equal(hasOpenQuote("don't"), false);
  });
});

describe("inferEntryType", () => {
  it("guesses the type of typed text", () => {
    assert.equal(inferEntryType(" 12 "), "integer");
    assert.equal(inferEntryType("1e-3"), "float");
    assert.equal(inferEntryType(".5"), "float");
    assert.equal(inferEntryType("-.inf"), "float");
    assert.equal(inferEntryType(".NaN"), "float");
    assert.equal(inferEntryType("0x10"), "string");
    assert.equal(inferEntryType("12345678901234567891"), "float");
    assert.equal(inferEntryType("1e999"), "string");
    assert.equal(inferEntryType("tRUE"), "string");
    assert.equal(inferEntryType("False"), "boolean");
    assert.equal(inferEntryType("null"), "null");
    assert.equal(inferEntryType("[1, a]"), "list");
    assert.equal(inferEntryType("[resnet, vit]"), "list");
    assert.equal(inferEntryType("[1, "), "string");
    assert.equal(inferEntryType('["a, b]'), "string");
    assert.equal(inferEntryType("adam"), "string");
    assert.equal(inferEntryType(""), "string");
  });
});

describe("fitsEntryType", () => {
  it("tells which types typed text can be kept as", () => {
    assert.equal(fitsEntryType("1", "string"), true);
    assert.equal(fitsEntryType("1", "float"), true);
    assert.equal(fitsEntryType("1.5", "integer"), false);
    assert.equal(fitsEntryType("adam", "boolean"), false);
    assert.equal(fitsEntryType("adam", "null"), false);
    assert.equal(fitsEntryType(" ~ ", "null"), true);
    assert.equal(fitsEntryType("", "null"), true);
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

  it("refuses numbers that are not finite", () => {
    assert.throws(() => stepNumber(Number.NaN, 1, "float", false), RangeError);
    assert.throws(() => stepNumber(Number.POSITIVE_INFINITY, -1, "float", false), RangeError);
  });
});

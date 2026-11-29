import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkNewKey } from "../src/content/checkNewKey.js";
import { FileDraft } from "../src/content/FileDraft.js";
import type { FileEntry } from "../src/content/FileEntry.js";
import { fitsEntryType } from "../src/content/fitsEntryType.js";
import { inferEntryType } from "../src/content/inferEntryType.js";
import { hasOpenQuote, parseEntryValue, parseListItem } from "../src/content/parseEntryValue.js";

const SAVED: readonly FileEntry[] = [
  { kind: "value", key: "defaults", type: "other", value: [{ backbone: "resnet" }, "_self_"], comment: null },
  { kind: "value", key: "name", type: "string", value: "yolo", comment: "model name" },
  {
    kind: "mapping",
    key: "thresholds",
    comment: null,
    entries: [
      { kind: "value", key: "score", type: "float", value: 0.25, comment: null },
      {
        kind: "mapping",
        key: "per_class",
        comment: null,
        entries: [{ kind: "value", key: "car", type: "float", value: 0.4, comment: null }],
      },
    ],
  },
];

describe("FileDraft", () => {
  it("starts with no edits", () => {
    const draft: FileDraft = new FileDraft(SAVED);
    assert.deepEqual(draft.edits, []);
    assert.equal(draft.stateOf(["thresholds", "score"]), "original");
    assert.equal(draft.entriesAt([]), SAVED);
  });

  it("sets values and forgets a value changed back", () => {
    const changed: FileDraft = new FileDraft(SAVED).withValue(["thresholds", "score"], "float", 0.3);
    assert.deepEqual(changed.edits, [{ op: "set", key: ["thresholds", "score"], type: "float", value: 0.3 }]);
    assert.equal(changed.stateOf(["thresholds", "score"]), "changed");
    assert.equal(changed.savedValueOf(["thresholds", "score"])?.value, 0.25);
    assert.equal(changed.changesUnder(["thresholds"]), 1);
    assert.equal(changed.changesUnder(["name"]), 0);
    assert.deepEqual(changed.withValue(["thresholds", "score"], "float", 0.25).edits, []);
    assert.deepEqual(changed.withSavedValue(["thresholds", "score"]).edits, []);
  });

  it("adds keys, mappings and keys inside new mappings in order", () => {
    const draft: FileDraft = new FileDraft(SAVED)
      .withAdded(["thresholds"], { kind: "value", key: "iou", type: "float", value: 0.45, comment: null })
      .withAdded([], { kind: "mapping", key: "augment", comment: null, entries: [] })
      .withAdded(["augment"], { kind: "value", key: "flip", type: "boolean", value: true, comment: null });
    assert.deepEqual(draft.edits, [
      { op: "add", key: ["thresholds", "iou"], type: "float", value: 0.45 },
      { op: "add", key: ["augment"], type: "mapping" },
      { op: "add", key: ["augment", "flip"], type: "boolean", value: true },
    ]);
    assert.equal(draft.stateOf(["augment"]), "added");
    assert.equal(draft.stateOf(["augment", "flip"]), "added");
    assert.equal(draft.changeCount, 3);
    assert.throws(() => draft.withAdded(["augment"], { kind: "value", key: "flip", type: "null", value: null, comment: null }), RangeError);
    assert.throws(() => draft.withAdded(["name"], { kind: "value", key: "x", type: "null", value: null, comment: null }), RangeError);
  });

  it("removes keys and what is under them, and drops edits of removed new keys", () => {
    const draft: FileDraft = new FileDraft(SAVED)
      .withValue(["thresholds", "score"], "float", 0.9)
      .withAdded([], { kind: "value", key: "seed", type: "integer", value: 1, comment: null })
      .without([["thresholds"], ["seed"], ["missing"]]);
    assert.deepEqual(draft.edits, [{ op: "remove", key: ["thresholds"] }]);
    assert.equal(draft.entriesAt(["thresholds"]), undefined);
  });

  it("refuses values for keys that hold keys or are missing", () => {
    assert.throws(() => new FileDraft(SAVED).withValue(["thresholds"], "integer", 1), RangeError);
    assert.throws(() => new FileDraft(SAVED).withValue(["absent"], "integer", 1), RangeError);
  });
});

describe("checkNewKey", () => {
  it("tells what keeps a key from being added", () => {
    assert.equal(checkNewKey("iou", SAVED), undefined);
    assert.equal(checkNewKey("  ", SAVED), "empty");
    assert.equal(checkNewKey("a.b", SAVED), "invalid");
    assert.equal(checkNewKey(" a", SAVED), "invalid");
    assert.equal(checkNewKey("name", SAVED), "duplicate");
  });
});

describe("inferEntryType", () => {
  it("guesses the type of typed text", () => {
    assert.equal(inferEntryType(" 12 "), "integer");
    assert.equal(inferEntryType("1e-3"), "float");
    assert.equal(inferEntryType(".5"), "float");
    assert.equal(inferEntryType("0x10"), "string");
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

describe("parseEntryValue", () => {
  it("reads values of each type", () => {
    assert.deepEqual(parseEntryValue(" 12 ", "integer"), { isValid: true, value: 12 });
    assert.deepEqual(parseEntryValue("1.5", "integer"), { isValid: false });
    assert.deepEqual(parseEntryValue("1e-3", "float"), { isValid: true, value: 0.001 });
    assert.deepEqual(parseEntryValue("", "float"), { isValid: false });
    assert.deepEqual(parseEntryValue("True", "boolean"), { isValid: true, value: true });
    assert.deepEqual(parseEntryValue("yes", "boolean"), { isValid: false });
    assert.deepEqual(parseEntryValue(" a ", "string"), { isValid: true, value: " a " });
    assert.deepEqual(parseEntryValue("anything", "null"), { isValid: true, value: null });
    assert.deepEqual(parseEntryValue("12345678901234567891", "integer"), { isValid: false });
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
    assert.deepEqual(parseListItem('"a'), { isValid: false });
    assert.equal(hasOpenQuote('"a, b'), true);
    assert.equal(hasOpenQuote('"a, b"'), false);
    assert.equal(hasOpenQuote("don't"), false);
  });
});

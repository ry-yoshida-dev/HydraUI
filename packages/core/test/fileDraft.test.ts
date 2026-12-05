import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkKey, type KeyCheck } from "../src/content/checkKey.js";
import { checkNewKey } from "../src/content/checkNewKey.js";
import { DraftRefusal } from "../src/content/DraftRefusal.js";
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
    assert.equal(draft.entriesAt([]), SAVED);
  });

  it("sets values and forgets a value changed back", () => {
    const changed: FileDraft = new FileDraft(SAVED).withValue(["thresholds", "score"], "float", 0.3);
    assert.deepEqual(changed.edits, [{ op: "set", key: ["thresholds", "score"], type: "float", value: 0.3 }]);
    assert.deepEqual(changed.withValue(["thresholds", "score"], "float", 0.25).edits, []);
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
    assert.equal(draft.changeCount, 3);
    assert.throws(
      () => draft.withAdded(["augment"], { kind: "value", key: "flip", type: "null", value: null, comment: null }),
      DraftRefusal,
    );
    assert.throws(() => draft.withAdded(["name"], { kind: "value", key: "x", type: "null", value: null, comment: null }), DraftRefusal);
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
    assert.throws(() => new FileDraft(SAVED).withValue(["thresholds"], "integer", 1), DraftRefusal);
    assert.throws(() => new FileDraft(SAVED).withValue(["absent"], "integer", 1), DraftRefusal);
  });

  it("refuses values that are not finite or not of their type", () => {
    const draft: FileDraft = new FileDraft(SAVED);
    assert.throws(() => draft.withValue(["thresholds", "score"], "float", Number.NaN), DraftRefusal);
    assert.throws(() => draft.withValue(["thresholds", "score"], "list", [1, Number.POSITIVE_INFINITY]), DraftRefusal);
    assert.throws(() => draft.withValue(["thresholds", "score"], "integer", 0.5), DraftRefusal);
    assert.throws(() => draft.withValue(["name"], "string", 3), DraftRefusal);
    assert.throws(() => draft.withValue(["name"], "list", [{ a: 1 }]), DraftRefusal);
    assert.throws(() => draft.withAdded([], { kind: "value", key: "seed", type: "integer", value: "1", comment: null }), DraftRefusal);
    assert.throws(
      () => draft.withAdded([], { kind: "value", key: "rows", type: "other", value: [{ a: Number.NaN }], comment: null }),
      DraftRefusal,
    );
    assert.throws(() => draft.withAdded([], { kind: "value", key: "a.b", type: "null", value: null, comment: null }), DraftRefusal);
    assert.throws(
      () =>
        draft.withAdded([], {
          kind: "mapping",
          key: "augment",
          comment: null,
          entries: [{ kind: "value", key: "flip", type: "boolean", value: "yes", comment: null }],
        }),
      DraftRefusal,
    );
  });

  it("names why it refuses a change, in words a user can read", () => {
    const draft: FileDraft = new FileDraft(SAVED);
    assert.throws(() => draft.withValue(["thresholds"], "integer", 1), {
      name: "DraftRefusal",
      reason: "holds-keys",
      message: "thresholds holds keys, not a value",
    });
    assert.throws(() => draft.withValue(["name"], "string", 3), {
      reason: "wrong-type",
      message: "name must hold a value of type string, given: 3",
    });
    assert.throws(() => draft.withAdded([], { kind: "value", key: "name", type: "null", value: null, comment: null }), {
      reason: "invalid-key",
      message: "name cannot be added: duplicate",
    });
    assert.throws(() => draft.withReference("source", ""), { reason: "missing-option", message: "An option is required" });
  });

  it("starts from a file as read, unless it is not a mapping of keys", () => {
    const content = { path: "model.yaml", text: "", revision: "1", editScope: "full", doc: null } as const;
    assert.equal(FileDraft.of({ ...content, entries: SAVED }).saved, SAVED);
    assert.throws(() => FileDraft.of({ ...content, entries: null }), {
      reason: "not-a-mapping",
      message: "model.yaml is not a mapping of keys, so its keys cannot be changed",
    });
  });

  it("saves a draft exactly when it can", () => {
    const draft: FileDraft = new FileDraft(SAVED)
      .withValue(["name"], "string", "rtdetr")
      .withAdded(["thresholds"], { kind: "value", key: "iou", type: "float", value: 0.45, comment: null })
      .without([["thresholds", "per_class"]]);
    assert.deepEqual(draft.unsavableChanges, []);
  });

  it("puts removed keys back where they were, with their comments", () => {
    const layout = (leadingComments: readonly string[], commentSpacing: number | undefined) =>
      ({ leadingComments, commentSpacing, itemLeadingComments: new Map() }) as const;
    const saved: readonly FileEntry[] = [
      { kind: "value", key: "classes", type: "other", value: [{ id: 1 }], comment: null, layout: layout(["# Classes kept"], undefined) },
      { kind: "value", key: "seed", type: "integer", value: 7, comment: "fixed", layout: layout([], 4) },
      { kind: "value", key: "name", type: "string", value: "yolo", comment: null, layout: layout([], undefined) },
    ];
    const removed: readonly FileEntry[] = new FileDraft(saved).without([["classes"], ["seed"]]).entries;
    // Undo: the draft of the saved removal goes back to the keys before it.
    const undone: FileDraft = new FileDraft(removed, saved);
    assert.deepEqual(undone.edits, [
      { op: "add", key: ["classes"], type: "other", value: [{ id: 1 }], before: "name", leadingComments: ["# Classes kept"] },
      { op: "add", key: ["seed"], type: "integer", value: 7, before: "name", comment: "fixed", commentSpacing: 4 },
    ]);
    assert.deepEqual(undone.unsavableChanges, []);
  });

  it("writes a key removed and added back where the draft has it, without its old comments", () => {
    const layout = { leadingComments: ["# fixed seed"], commentSpacing: 2, itemLeadingComments: new Map() } as const;
    const saved: readonly FileEntry[] = [
      { kind: "value", key: "seed", type: "integer", value: 7, comment: "old", layout },
      { kind: "value", key: "name", type: "string", value: "yolo", comment: null, layout: { ...layout, leadingComments: [] } },
    ];
    const readded: FileDraft = new FileDraft(saved)
      .without([["seed"]])
      .withAdded([], { kind: "value", key: "seed", type: "integer", value: 8, comment: null });
    assert.deepEqual(
      readded.entries.map((entry: FileEntry) => entry.key),
      ["name", "seed"],
    );
    assert.deepEqual(readded.edits, [
      { op: "remove", key: ["seed"] },
      { op: "add", key: ["seed"], type: "integer", value: 8 },
    ]);
    assert.deepEqual(readded.unsavableChanges, []);
    const last: FileDraft = new FileDraft([...saved].reverse())
      .without([["seed"]])
      .withAdded([], { kind: "value", key: "seed", type: "integer", value: 7, comment: null });
    assert.deepEqual(last.edits, [
      { op: "remove", key: ["seed"] },
      { op: "add", key: ["seed"], type: "integer", value: 7 },
    ]);
    assert.deepEqual(last.unsavableChanges, []);
  });

  it("moves keys drafted in another order, keeping the most of them in place", () => {
    const value = (key: string): FileEntry => ({ kind: "value", key, type: "integer", value: 1, comment: null });
    const moved: FileDraft = new FileDraft(
      [value("a"), value("b"), value("c"), value("d")],
      [value("d"), value("a"), value("b"), value("c")],
    );
    assert.deepEqual(moved.edits, [
      { op: "remove", key: ["d"] },
      { op: "add", key: ["d"], type: "integer", value: 1, before: "a" },
    ]);
    assert.deepEqual(moved.unsavableChanges, []);
  });

  it("sets values of type other and reports comments it cannot change", () => {
    const saved: readonly FileEntry[] = [{ kind: "value", key: "rows", type: "other", value: [{ a: 1 }], comment: "old" }];
    const edited: FileDraft = new FileDraft(saved, [{ kind: "value", key: "rows", type: "other", value: [{ a: 2 }], comment: "new" }]);
    assert.deepEqual(edited.edits, [{ op: "set", key: ["rows"], type: "other", value: [{ a: 2 }] }]);
    assert.deepEqual(edited.unsavableChanges, [{ key: ["rows"], reason: "comment" }]);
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

describe("checkKey", () => {
  it("makes the shared checks first, then the further ones in order", () => {
    const calls: string[] = [];
    const record =
      (problem: string | undefined): KeyCheck<string> =>
      (key: string) => {
        calls.push(`${key}:${String(problem)}`);
        return problem;
      };
    assert.equal(checkKey("a[0]", [record("late")]), "invalid");
    assert.equal(checkKey("", [record("late")]), "empty");
    assert.deepEqual(calls, []);
    assert.equal(checkKey("seed", [record(undefined), record("first"), record("second")]), "first");
    assert.deepEqual(calls, ["seed:undefined", "seed:first"]);
    assert.equal(checkKey("seed", []), undefined);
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

describe("FileDraft with floats JSON cannot hold", () => {
  it("sets them as the protocol spells them", () => {
    const draft: FileDraft = new FileDraft([{ kind: "value", key: "limit", type: "float", value: "Infinity", comment: null }]);
    assert.deepEqual(draft.withValue(["limit"], "float", "NaN").edits, [{ op: "set", key: ["limit"], type: "float", value: "NaN" }]);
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

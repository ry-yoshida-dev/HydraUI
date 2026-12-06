import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DraftRefusal } from "../src/drafts/DraftRefusal.js";
import { FileDraft } from "../src/drafts/FileDraft.js";
import type { FileEntry } from "../src/content/FileEntry.js";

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

  it("refuses to add or remove keys and references in a file whose server edits values only", () => {
    const content = { path: "model.yaml", text: "", revision: "1", entries: SAVED, editScope: "values", doc: null } as const;
    const draft: FileDraft = FileDraft.of(content);
    assert.equal(draft.scope, "values");
    const refusal = { name: "DraftRefusal", reason: "outside-edit-scope" } as const;
    assert.throws(() => draft.withAdded([], { kind: "value", key: "iou", type: "float", value: 0.5, comment: null }), refusal);
    assert.throws(() => draft.without([["name"]]), refusal);
    assert.throws(() => draft.withReference("head", "fcos"), refusal);
    assert.throws(() => draft.withoutReferences(new Set(["backbone"])), refusal);
    const edited: FileDraft = draft.withValue(["thresholds", "score"], "float", 0.3).withReferenceOption("backbone", "vit");
    assert.equal(edited.scope, "values");
    assert.equal(edited.changeCount, 2);
    assert.throws(() => edited.without([["name"]]), refusal);
    assert.equal(FileDraft.of({ ...content, editScope: "full" }).without([["name"]]).changeCount, 1);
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

describe("FileDraft with floats JSON cannot hold", () => {
  it("sets them as the protocol spells them", () => {
    const draft: FileDraft = new FileDraft([{ kind: "value", key: "limit", type: "float", value: "Infinity", comment: null }]);
    assert.deepEqual(draft.withValue(["limit"], "float", "NaN").edits, [{ op: "set", key: ["limit"], type: "float", value: "NaN" }]);
  });
});

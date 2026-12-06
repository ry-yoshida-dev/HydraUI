import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fileEditsBetween } from "../src/drafts/fileEditsBetween.js";
import { keptKeys } from "../src/drafts/keptKeys.js";
import type { FileEntry } from "../src/content/FileEntry.js";

const SAVED: readonly FileEntry[] = [
  { kind: "value", key: "defaults", type: "other", value: [{ source: "file" }, "_self_"], comment: null },
  { kind: "value", key: "name", type: "string", value: "yolo", comment: null },
  {
    kind: "mapping",
    key: "thresholds",
    comment: null,
    entries: [{ kind: "value", key: "score", type: "float", value: 0.25, comment: null }],
  },
  { kind: "value", key: "seed", type: "integer", value: 7, comment: null },
];

describe("fileEditsBetween", () => {
  it("finds no edit between the same keys", () => {
    assert.deepEqual(fileEditsBetween(SAVED, SAVED), []);
  });

  it("orders reference edits, removals, changes of keys that stay and additions", () => {
    const edited: readonly FileEntry[] = [
      { kind: "value", key: "defaults", type: "other", value: [{ source: "camera" }, "_self_"], comment: null },
      { kind: "value", key: "name", type: "string", value: "rtdetr", comment: null },
      { kind: "value", key: "epochs", type: "integer", value: 10, comment: "training length" },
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
    assert.deepEqual(fileEditsBetween(SAVED, edited), [
      { op: "choose", group: "source", option: "camera" },
      { op: "remove", key: ["seed"] },
      { op: "set", key: ["name"], type: "string", value: "rtdetr" },
      // Keys that stay are compared down to their own keys before the keys added beside them.
      { op: "add", key: ["thresholds", "per_class"], type: "mapping" },
      { op: "add", key: ["thresholds", "per_class", "car"], type: "float", value: 0.4 },
      { op: "add", key: ["epochs"], type: "integer", value: 10, before: "thresholds", comment: "training length" },
    ]);
  });

  it("removes and adds again a key whose kind changed", () => {
    const edited: readonly FileEntry[] = [...SAVED.slice(0, 3), { kind: "mapping", key: "seed", comment: null, entries: [] }];
    assert.deepEqual(fileEditsBetween(SAVED, edited), [
      { op: "remove", key: ["seed"] },
      { op: "add", key: ["seed"], type: "mapping" },
    ]);
  });

  it("sets a value whose type changed", () => {
    const edited: readonly FileEntry[] = [...SAVED.slice(0, 3), { kind: "value", key: "seed", type: "string", value: "7", comment: null }];
    assert.deepEqual(fileEditsBetween(SAVED, edited), [{ op: "set", key: ["seed"], type: "string", value: "7" }]);
  });
});

describe("keptKeys", () => {
  const value = (key: string): FileEntry => ({ kind: "value", key, type: "integer", value: 1, comment: null });

  it("keeps the most keys that stay in order, moving the rest", () => {
    const saved: readonly FileEntry[] = ["a", "b", "c", "d", "e"].map(value);
    assert.deepEqual([...keptKeys(saved, ["d", "a", "b", "c", "e"].map(value))], ["a", "b", "c", "e"]);
    assert.deepEqual([...keptKeys(saved, ["a", "e", "b", "c", "d"].map(value))], ["a", "b", "c", "d"]);
    assert.equal(keptKeys(saved, ["e", "d", "c", "b", "a"].map(value)).size, 1);
    assert.deepEqual([...keptKeys(saved, [])], []);
  });

  it("moves keys added anew, of another kind or not saved", () => {
    const layout = { leadingComments: ["# note"], commentSpacing: undefined, itemLeadingComments: new Map() } as const;
    const saved: readonly FileEntry[] = [{ ...value("a"), layout }, value("b"), value("c")];
    const edited: readonly FileEntry[] = [value("a"), { kind: "mapping", key: "b", comment: null, entries: [] }, value("c"), value("x")];
    assert.deepEqual([...keptKeys(saved, edited)], ["c"]);
  });
});

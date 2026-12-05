import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fileEditsBetween } from "../src/content/fileEditsBetween.js";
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

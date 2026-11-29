import type { FileEntry } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { summarizeEdits } from "./summarizeEdits.js";

const BEFORE: readonly FileEntry[] = [
  { kind: "value", key: "defaults", type: "other", value: [{ "sink@output": "file" }, "_self_"], comment: null },
  {
    kind: "mapping",
    key: "train",
    comment: null,
    entries: [{ kind: "value", key: "batch_size", type: "integer", value: 16, comment: null }],
  },
];

describe("summarizeEdits", () => {
  it("names a changed value with the value before it", () => {
    assert.deepEqual(summarizeEdits(BEFORE, [{ op: "set", key: ["train", "batch_size"], type: "integer", value: 32 }]), {
      kind: "value",
      key: "train.batch_size",
      before: 16,
      after: 32,
    });
  });

  it("names a reference by the key its config is placed at", () => {
    assert.deepEqual(summarizeEdits(BEFORE, [{ op: "choose", group: "sink@output", option: "screen" }]), {
      kind: "option",
      name: "output",
      before: "file",
      after: "screen",
    });
  });

  it("counts a mapping added with its keys as one key", () => {
    const summary = summarizeEdits(BEFORE, [
      { op: "add", key: ["augment"], type: "mapping" },
      { op: "add", key: ["augment", "flip"], type: "boolean", value: true },
    ]);
    assert.deepEqual(summary, { kind: "added", key: "augment" });
  });

  it("lists every key and reference removed together", () => {
    const summary = summarizeEdits(BEFORE, [
      { op: "exclude", group: "sink@output" },
      { op: "remove", key: ["train"] },
    ]);
    assert.deepEqual(summary, { kind: "removed", keys: ["output", "train"] });
  });

  it("counts changes of different kinds", () => {
    const summary = summarizeEdits(BEFORE, [
      { op: "set", key: ["train", "batch_size"], type: "integer", value: 8 },
      { op: "add", key: ["epochs"], type: "integer", value: 3 },
    ]);
    assert.deepEqual(summary, { kind: "several", count: 2 });
  });

  it("refuses a save without edits", () => {
    assert.throws(() => summarizeEdits(BEFORE, []), RangeError);
  });
});

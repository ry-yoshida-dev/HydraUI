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
    assert.deepEqual(summarizeEdits(BEFORE, BEFORE, [{ op: "set", key: ["train", "batch_size"], type: "integer", value: 32 }]), {
      kind: "value",
      key: "train.batch_size",
      before: 16,
      after: 32,
    });
  });

  it("names a reference by the key its config is placed at", () => {
    assert.deepEqual(summarizeEdits(BEFORE, BEFORE, [{ op: "choose", group: "sink@output", option: "screen" }]), {
      kind: "option",
      name: "output",
      before: "file",
      after: "screen",
    });
  });

  it("finds a reference written with a keyword by its identity", () => {
    const optional: readonly FileEntry[] = [
      { kind: "value", key: "defaults", type: "other", value: [{ "optional tracker": "sort" }, "_self_"], comment: null },
    ];
    assert.deepEqual(summarizeEdits(optional, optional, [{ op: "choose", group: "tracker", option: "byte" }]), {
      kind: "option",
      name: "tracker",
      before: "sort",
      after: "byte",
    });
    assert.deepEqual(summarizeEdits(optional, [], [{ op: "exclude", group: "tracker" }]), { kind: "removed", keys: ["tracker"] });
  });

  it("names an included reference by the key its config is placed at", () => {
    const after: readonly FileEntry[] = [
      {
        kind: "value",
        key: "defaults",
        type: "other",
        value: [{ "sink@output": "file" }, { "logger@log": "csv" }, "_self_"],
        comment: null,
      },
    ];
    assert.deepEqual(summarizeEdits(BEFORE, after, [{ op: "include", group: "logger@log", option: "csv" }]), { kind: "added", key: "log" });
  });

  it("counts a mapping added with its keys as one key", () => {
    const summary = summarizeEdits(BEFORE, BEFORE, [
      { op: "add", key: ["augment"], type: "mapping" },
      { op: "add", key: ["augment", "flip"], type: "boolean", value: true },
    ]);
    assert.deepEqual(summary, { kind: "added", key: "augment" });
  });

  it("lists every key and reference removed together", () => {
    const summary = summarizeEdits(BEFORE, BEFORE, [
      { op: "exclude", group: "sink@output" },
      { op: "remove", key: ["train"] },
    ]);
    assert.deepEqual(summary, { kind: "removed", keys: ["output", "train"] });
  });

  it("counts changes of different kinds", () => {
    const summary = summarizeEdits(BEFORE, BEFORE, [
      { op: "set", key: ["train", "batch_size"], type: "integer", value: 8 },
      { op: "add", key: ["epochs"], type: "integer", value: 3 },
    ]);
    assert.deepEqual(summary, { kind: "several", count: 2 });
  });

  it("refuses a save without edits", () => {
    assert.throws(() => summarizeEdits(BEFORE, BEFORE, []), RangeError);
  });
});

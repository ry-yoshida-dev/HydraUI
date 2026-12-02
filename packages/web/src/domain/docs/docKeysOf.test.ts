import { referencesOf, type FileEntry } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { docKeysOf } from "./docKeysOf.js";

describe("docKeysOf", () => {
  it("lists every key path and every reference key", () => {
    const entries: readonly FileEntry[] = [
      { kind: "value", key: "defaults", type: "other", value: [{ "sink@output": "file" }, "_self_"], comment: null },
      {
        kind: "mapping",
        key: "thresholds",
        comment: null,
        entries: [{ kind: "value", key: "iou", type: "float", value: 0.5, comment: null }],
      },
    ];
    assert.deepEqual([...docKeysOf(entries, referencesOf(entries))].sort(), ["defaults", "sink@output", "thresholds", "thresholds.iou"]);
  });

  it("lists a reference written with a keyword under its identity too", () => {
    const entries: readonly FileEntry[] = [
      { kind: "value", key: "defaults", type: "other", value: [{ "optional tracker": "sort" }, "_self_"], comment: null },
    ];
    assert.deepEqual([...docKeysOf(entries, referencesOf(entries))].sort(), ["defaults", "optional tracker", "tracker"]);
  });
});

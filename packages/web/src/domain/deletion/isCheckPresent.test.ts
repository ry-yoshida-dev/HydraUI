import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileDraft, type FileEntry } from "@hydra-ui/core";

import { isCheckPresent } from "./isCheckPresent.js";

const ENTRIES: readonly FileEntry[] = [
  { kind: "value", key: "defaults", type: "other", value: [{ "sink@output": "file" }, "_self_"], comment: null },
  { kind: "value", key: "rate", type: "integer", value: 1, comment: null },
  {
    kind: "mapping",
    key: "model",
    comment: null,
    entries: [{ kind: "value", key: "depth", type: "integer", value: 2, comment: null }],
  },
];

describe("isCheckPresent", () => {
  const draft = new FileDraft(ENTRIES);

  it("finds a key at the level shown only", () => {
    assert.equal(isCheckPresent({ kind: "key", key: "rate" }, draft, []), true);
    assert.equal(isCheckPresent({ kind: "key", key: "depth" }, draft, ["model"]), true);
    assert.equal(isCheckPresent({ kind: "key", key: "depth" }, draft, []), false);
    assert.equal(isCheckPresent({ kind: "key", key: "gone" }, draft, []), false);
  });

  it("finds a reference at the top of the file only", () => {
    assert.equal(isCheckPresent({ kind: "reference", key: "sink@output" }, draft, []), true);
    assert.equal(isCheckPresent({ kind: "reference", key: "sink@output" }, draft, ["model"]), false);
    assert.equal(isCheckPresent({ kind: "reference", key: "source" }, draft, []), false);
  });
});

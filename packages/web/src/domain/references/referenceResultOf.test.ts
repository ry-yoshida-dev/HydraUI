import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FileEntry } from "@hydra-ui/core";

import type { ReferenceResultInput } from "./ReferenceResultInput.js";
import type { ReferenceResultLine } from "./ReferenceResultLine.js";
import { referenceResultOf } from "./referenceResultOf.js";

const value = (key: string, text: string | number): FileEntry => ({
  kind: "value",
  key,
  type: typeof text === "number" ? "float" : "string",
  value: text,
  comment: null,
});

const BASE: ReferenceResultInput = {
  destination: { kind: "key", key: "optimizer" },
  incoming: [value("lr", 0.001), value("betas", "fixed")],
  fileEntries: [{ kind: "value", key: "defaults", type: "other", value: [], comment: null }, value("lr", 0.1), value("epochs", 30)],
  referencedKeys: [],
  filePackage: "",
  topKeys: new Set(["lr", "epochs", "trainer"]),
};

/** Lines as `depth key: value` with `+` for new lines and the clash after `!`. */
function text(lines: readonly ReferenceResultLine[]): readonly string[] {
  return lines.map((line: ReferenceResultLine) =>
    line.kind === "more"
      ? `${line.depth} …`
      : `${line.depth} ${line.isNew ? "+" : ""}${line.key}${line.value === undefined ? ":" : `: ${line.value}`}${line.clash === undefined ? "" : ` !${line.clash}`}`,
  );
}

describe("referenceResultOf", () => {
  it("puts the config under its key beside the file's own keys", () => {
    assert.deepEqual(text(referenceResultOf(BASE)), ["0 +optimizer:", "1 +lr: 0.001", "1 +betas: fixed", "0 lr: 0.1", "0 epochs: 30"]);
  });

  it("merges the config into the file's level, keeping the file's own value of a key both write", () => {
    assert.deepEqual(text(referenceResultOf({ ...BASE, destination: { kind: "here" } })), [
      "0 +betas: fixed",
      "0 lr: 0.1 !fileWins",
      "0 epochs: 30",
    ]);
  });

  it("writes lists in brackets", () => {
    const list: FileEntry = { kind: "value", key: "sizes", type: "list", value: [1, 2], comment: null };
    assert.deepEqual(text(referenceResultOf({ ...BASE, incoming: [list] })).slice(1, 2), ["1 +sizes: [1, 2]"]);
  });

  it("shows the keys the file's references place before the new lines", () => {
    assert.deepEqual(text(referenceResultOf({ ...BASE, referencedKeys: ["source"] })).slice(0, 2), ["0 source: {…}", "0 +optimizer:"]);
  });

  it("leads to a nested file through its package", () => {
    assert.deepEqual(text(referenceResultOf({ ...BASE, filePackage: "trainer.setup", destination: { kind: "here" } })), [
      "0 trainer:",
      "1 setup:",
      "2 +betas: fixed",
      "2 lr: 0.1 !fileWins",
      "2 epochs: 30",
    ]);
  });

  it("puts a config at the top of the config, which is the file's level for a file at the top", () => {
    assert.deepEqual(text(referenceResultOf({ ...BASE, filePackage: "trainer", destination: { kind: "global" } })), [
      "0 +lr: 0.001 !alsoAtTop",
      "0 +betas: fixed",
      "0 …",
    ]);
    assert.deepEqual(
      referenceResultOf({ ...BASE, destination: { kind: "global" } }),
      referenceResultOf({ ...BASE, destination: { kind: "here" } }),
    );
  });

  it("shows a file the config does not load from its own level", () => {
    assert.deepEqual(text(referenceResultOf({ ...BASE, filePackage: undefined, destination: { kind: "global" } })), [
      "0 +lr: 0.001 !alsoAtTop",
      "0 +betas: fixed",
      "0 …",
    ]);
  });
});

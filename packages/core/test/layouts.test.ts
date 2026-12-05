import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { EntryLayout } from "../src/content/EntryLayout.js";
import type { FileEntry } from "../src/content/FileEntry.js";
import { withLayouts } from "../src/content/withLayouts.js";

const TEXT: string = [
  "# Detector config",
  "",
  "# Opening comment kept by the file",
  "defaults:",
  "  # Where frames come from",
  "  - source: file",
  "  - optional sink@output: overlay",
  "",
  "  # Not right above",
  "",
  "  - _self_",
  "# Scores",
  "thresholds:  # all thresholds",
  "  # lowest score kept",
  "  score: 0.25   # keep low",
  "    # deeper, not the key's",
  "  iou: 0.45",
  "note: |",
  "  # text, not a comment",
  "  key: inside the scalar",
  "boxes:",
  "  - x: 1",
  "    # inside a list item",
  "    y: 2",
].join("\n");

const ENTRIES: readonly FileEntry[] = [
  {
    kind: "value",
    key: "defaults",
    type: "other",
    value: [{ source: "file" }, { "optional sink@output": "overlay" }, "_self_"],
    comment: null,
  },
  {
    kind: "mapping",
    key: "thresholds",
    comment: "all thresholds",
    entries: [
      { kind: "value", key: "score", type: "float", value: 0.25, comment: "keep low" },
      { kind: "value", key: "iou", type: "float", value: 0.45, comment: null },
    ],
  },
  { kind: "value", key: "note", type: "string", value: "# text, not a comment\nkey: inside the scalar\n", comment: null },
  { kind: "value", key: "boxes", type: "other", value: [{ x: 1, y: 2 }], comment: null },
];

function layoutAt(entries: readonly FileEntry[], ...path: string[]): EntryLayout | undefined {
  const [first, ...rest] = path;
  const entry: FileEntry | undefined = entries.find((candidate: FileEntry) => candidate.key === first);
  if (rest.length === 0 || entry?.kind !== "mapping") {
    return rest.length === 0 ? entry?.layout : undefined;
  }
  return layoutAt(entry.entries, ...rest);
}

describe("withLayouts", () => {
  const entries: readonly FileEntry[] = withLayouts(ENTRIES, TEXT);

  it("reads the comment lines right above each key, never the ones opening the file", () => {
    assert.deepEqual(layoutAt(entries, "defaults")?.leadingComments, []);
    assert.deepEqual(layoutAt(entries, "thresholds")?.leadingComments, ["# Scores"]);
    assert.deepEqual(layoutAt(entries, "thresholds", "score")?.leadingComments, ["# lowest score kept"]);
    assert.deepEqual(layoutAt(entries, "thresholds", "iou")?.leadingComments, []);
    assert.deepEqual(layoutAt(entries, "note")?.leadingComments, []);
    assert.deepEqual(layoutAt(entries, "boxes")?.leadingComments, []);
  });

  it("reads the spaces before end-of-line comments", () => {
    assert.equal(layoutAt(entries, "thresholds")?.commentSpacing, 2);
    assert.equal(layoutAt(entries, "thresholds", "score")?.commentSpacing, 3);
    assert.equal(layoutAt(entries, "thresholds", "iou")?.commentSpacing, undefined);
  });

  it("reads the comment lines above each entry of the defaults list by identity", () => {
    assert.deepEqual(
      layoutAt(entries, "defaults")?.itemLeadingComments,
      new Map([
        ["source", ["# Where frames come from"]],
        ["sink@output", []],
      ]),
    );
    assert.deepEqual(layoutAt(entries, "thresholds")?.itemLeadingComments, new Map());
  });

  it("keeps the keys as the server read them", () => {
    assert.deepEqual(
      entries.map((entry: FileEntry) => ({ ...entry, layout: undefined, entries: undefined })),
      ENTRIES.map((entry: FileEntry) => ({ ...entry, layout: undefined, entries: undefined })),
    );
  });

  it("reads the comment lines above a defaults entry written with several spaces after its dash", () => {
    const defaults: FileEntry = { kind: "value", key: "defaults", type: "other", value: [{ db: "mysql" }], comment: null };
    const [laidOut] = withLayouts([defaults], "defaults:\n  # the db\n  -   db: mysql\n");
    assert.deepEqual(laidOut?.layout?.itemLeadingComments, new Map([["db", ["# the db"]]]));
  });
});

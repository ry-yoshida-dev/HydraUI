import type { FileTreeNode } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { TreeRow } from "./TreeRow.js";
import { treeMoveOf } from "./treeMoveOf.js";
import { visibleTreeRowsOf } from "./visibleTreeRowsOf.js";

const TREE: readonly FileTreeNode[] = [
  { kind: "file", name: "config.yaml", path: "config.yaml", isInUse: true },
  {
    kind: "directory",
    name: "detector",
    path: "detector",
    isInUse: true,
    children: [
      { kind: "file", name: "yolo.yaml", path: "detector/yolo.yaml", isInUse: true },
      { kind: "file", name: "detr.yaml", path: "detector/detr.yaml", isInUse: false },
    ],
  },
  { kind: "directory", name: "empty", path: "empty", isInUse: false, children: [] },
];
const OPEN: readonly TreeRow[] = visibleTreeRowsOf(TREE, new Set());
const FOLDED: readonly TreeRow[] = visibleTreeRowsOf(TREE, new Set(["detector"]));

describe("treeMoveOf", () => {
  it("moves up and down the rows shown, stopping at the ends", () => {
    assert.deepEqual(treeMoveOf(OPEN, "detector", "ArrowDown", true), { kind: "focus", path: "detector/yolo.yaml" });
    assert.deepEqual(treeMoveOf(FOLDED, "detector", "ArrowDown", true), { kind: "focus", path: "empty" });
    assert.deepEqual(treeMoveOf(OPEN, "detector", "ArrowUp", true), { kind: "focus", path: "config.yaml" });
    assert.equal(treeMoveOf(OPEN, "config.yaml", "ArrowUp", true), undefined);
    assert.equal(treeMoveOf(OPEN, "empty", "ArrowDown", true), undefined);
  });

  it("goes to the first and last row with Home and End", () => {
    assert.deepEqual(treeMoveOf(OPEN, "detector/detr.yaml", "Home", true), { kind: "focus", path: "config.yaml" });
    assert.deepEqual(treeMoveOf(OPEN, "config.yaml", "End", true), { kind: "focus", path: "empty" });
  });

  it("unfolds a folded directory with →, then moves into it", () => {
    assert.deepEqual(treeMoveOf(FOLDED, "detector", "ArrowRight", true), { kind: "expand", path: "detector" });
    assert.deepEqual(treeMoveOf(OPEN, "detector", "ArrowRight", true), { kind: "focus", path: "detector/yolo.yaml" });
    assert.equal(treeMoveOf(OPEN, "empty", "ArrowRight", true), undefined);
    assert.equal(treeMoveOf(OPEN, "config.yaml", "ArrowRight", true), undefined);
  });

  it("folds an open directory with ←, else goes to the directory holding the row", () => {
    assert.deepEqual(treeMoveOf(OPEN, "detector", "ArrowLeft", true), { kind: "collapse", path: "detector" });
    assert.deepEqual(treeMoveOf(OPEN, "detector/detr.yaml", "ArrowLeft", true), { kind: "focus", path: "detector" });
    assert.equal(treeMoveOf(FOLDED, "detector", "ArrowLeft", true), undefined);
  });

  it("only moves with → and ← where directories cannot be folded", () => {
    assert.deepEqual(treeMoveOf(OPEN, "detector", "ArrowRight", false), { kind: "focus", path: "detector/yolo.yaml" });
    assert.equal(treeMoveOf(OPEN, "detector", "ArrowLeft", false), undefined);
    assert.equal(treeMoveOf(FOLDED, "detector", "ArrowRight", false), undefined);
  });

  it("moves to the next row whose name starts with a typed character, round to the top", () => {
    assert.deepEqual(treeMoveOf(OPEN, "config.yaml", "d", true), { kind: "focus", path: "detector" });
    assert.deepEqual(treeMoveOf(OPEN, "detector", "D", true), { kind: "focus", path: "detector/detr.yaml" });
    assert.deepEqual(treeMoveOf(OPEN, "empty", "c", true), { kind: "focus", path: "config.yaml" });
    assert.equal(treeMoveOf(OPEN, "config.yaml", "z", true), undefined);
    assert.equal(treeMoveOf(OPEN, "config.yaml", " ", true), undefined);
    assert.equal(treeMoveOf(OPEN, "config.yaml", "Tab", true), undefined);
  });

  it("does nothing for a row not shown", () => {
    assert.equal(treeMoveOf(FOLDED, "detector/yolo.yaml", "ArrowDown", true), undefined);
  });
});

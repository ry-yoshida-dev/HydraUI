import type { FileTreeNode } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { TreeRow } from "./TreeRow.js";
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
];

describe("visibleTreeRowsOf", () => {
  it("lists every row in order with its depth and place", () => {
    const rows: readonly TreeRow[] = visibleTreeRowsOf(TREE, new Set());
    assert.deepEqual(
      rows.map((row: TreeRow) => [row.node.path, row.level, row.parentPath, row.position, row.setSize]),
      [
        ["config.yaml", 1, undefined, 1, 2],
        ["detector", 1, undefined, 2, 2],
        ["detector/yolo.yaml", 2, "detector", 1, 2],
        ["detector/detr.yaml", 2, "detector", 2, 2],
      ],
    );
  });

  it("leaves out the entries of folded directories", () => {
    const rows: readonly TreeRow[] = visibleTreeRowsOf(TREE, new Set(["detector"]));
    assert.deepEqual(
      rows.map((row: TreeRow) => row.node.path),
      ["config.yaml", "detector"],
    );
  });
});

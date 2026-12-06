import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { historyProblemTextOf } from "./historyProblemTextOf.js";

const labels = englishExplorerLabels;

describe("historyProblemTextOf", () => {
  it("names the file changed elsewhere", () => {
    assert.equal(historyProblemTextOf({ kind: "changedElsewhere", path: "a.yaml" }, labels), labels.historyChangedElsewhere("a.yaml"));
  });

  it("tells undo from redo", () => {
    assert.equal(
      historyProblemTextOf({ kind: "cannotRestore", direction: "undo", path: "a.yaml", keys: ["x"] }, labels),
      labels.cannotUndo("a.yaml", ["x"]),
    );
    assert.equal(
      historyProblemTextOf({ kind: "cannotRestore", direction: "redo", path: "a.yaml", keys: ["x"] }, labels),
      labels.cannotRedo("a.yaml", ["x"]),
    );
    assert.equal(historyProblemTextOf({ kind: "failed", direction: "undo", message: "gone" }, labels), labels.undoFailed("gone"));
    assert.equal(historyProblemTextOf({ kind: "failed", direction: "redo", message: "gone" }, labels), labels.redoFailed("gone"));
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EditHistory } from "./EditHistory.js";
import type { EditStep } from "./EditStep.js";

function stepOf(path: string, revision: string): EditStep {
  return { path, before: [], after: [], revision, summary: { kind: "several", count: 1 } };
}

describe("EditHistory", () => {
  it("moves steps between undo and redo with the file's new revision", () => {
    const first: EditStep = stepOf("train.yaml", "r1");
    const second: EditStep = stepOf("model.yaml", "m1");
    const recorded: EditHistory = EditHistory.EMPTY.withRecorded(first).withRecorded(second);
    const undone: EditHistory = recorded.withUndone(second, "m2");
    assert.deepEqual(undone.undoSteps, [first]);
    assert.deepEqual(undone.redoSteps, [{ ...second, revision: "m2" }]);
    const [toRedo] = undone.redoSteps;
    assert.ok(toRedo !== undefined);
    const redone: EditHistory = undone.withRedone(toRedo, "m3");
    assert.deepEqual(redone.undoSteps, [first, { ...second, revision: "m3" }]);
    assert.deepEqual(redone.redoSteps, []);
  });

  it("drops what can be made again once a new change is saved", () => {
    const first: EditStep = stepOf("train.yaml", "r1");
    const undone: EditHistory = EditHistory.EMPTY.withRecorded(first).withUndone(first, "r2");
    const next: EditStep = stepOf("train.yaml", "r3");
    assert.deepEqual(undone.withRecorded(next).redoSteps, []);
  });

  it("forgets every step of a file", () => {
    const kept: EditStep = stepOf("model.yaml", "m1");
    const history: EditHistory = EditHistory.EMPTY.withRecorded(stepOf("train.yaml", "r1")).withRecorded(kept);
    assert.deepEqual(history.withoutFile("train.yaml").undoSteps, [kept]);
  });

  it("refuses steps it does not hold", () => {
    assert.throws(() => EditHistory.EMPTY.withUndone(stepOf("train.yaml", "r1"), "r2"), RangeError);
    assert.throws(() => EditHistory.EMPTY.withRedone(stepOf("train.yaml", "r1"), "r2"), RangeError);
  });
});

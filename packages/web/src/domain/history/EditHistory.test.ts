import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EditHistory } from "./EditHistory.js";
import type { EditStep } from "./EditStep.js";

function stepOf(path: string): EditStep {
  return { path, before: [], after: [], summary: { kind: "several", count: 1 } };
}

describe("EditHistory", () => {
  it("moves steps between undo and redo, keeping each file's latest revision", () => {
    const first: EditStep = stepOf("train.yaml");
    const second: EditStep = stepOf("train.yaml");
    const recorded: EditHistory = EditHistory.EMPTY.withRecorded(first, "r0", "r1").withRecorded(second, "r1", "r2");
    assert.equal(recorded.revisionOf("train.yaml"), "r2");
    const undone: EditHistory = recorded.withUndone(second, "r3");
    assert.deepEqual(undone.undoSteps, [first]);
    assert.deepEqual(undone.redoSteps, [second]);
    // The step before is undone against the revision the last undo left, whatever text it wrote.
    assert.equal(undone.revisionOf("train.yaml"), "r3");
    const redone: EditHistory = undone.withUndone(first, "r4").withRedone(first, "r5");
    assert.deepEqual(redone.undoSteps, [first]);
    assert.deepEqual(redone.redoSteps, [second]);
    assert.equal(redone.revisionOf("train.yaml"), "r5");
  });

  it("drops what can be made again once a new change is saved", () => {
    const first: EditStep = stepOf("train.yaml");
    const undone: EditHistory = EditHistory.EMPTY.withRecorded(first, "r0", "r1").withUndone(first, "r2");
    assert.deepEqual(undone.withRecorded(stepOf("train.yaml"), "r2", "r3").redoSteps, []);
  });

  it("forgets a file's earlier steps when a save starts from a revision it did not know", () => {
    const kept: EditStep = stepOf("model.yaml");
    const latest: EditStep = stepOf("train.yaml");
    const history: EditHistory = EditHistory.EMPTY.withRecorded(stepOf("train.yaml"), "r0", "r1")
      .withRecorded(kept, "m0", "m1")
      .withRecorded(latest, "changed", "r2");
    assert.deepEqual(history.undoSteps, [kept, latest]);
  });

  it("forgets every step of a file", () => {
    const kept: EditStep = stepOf("model.yaml");
    const history: EditHistory = EditHistory.EMPTY.withRecorded(stepOf("train.yaml"), "r0", "r1").withRecorded(kept, "m0", "m1");
    const without: EditHistory = history.withoutFile("train.yaml");
    assert.deepEqual(without.undoSteps, [kept]);
    assert.equal(without.revisionOf("train.yaml"), undefined);
  });

  it("keeps a step made again while a save of another file dropped the steps to make again", () => {
    const redoing: EditStep = stepOf("train.yaml");
    const other: EditStep = stepOf("model.yaml");
    const undone: EditHistory = EditHistory.EMPTY.withRecorded(redoing, "r0", "r1").withUndone(redoing, "r2");
    // The other file is saved while the redo is still in flight.
    const saved: EditHistory = undone.withRecorded(other, "m0", "m1");
    assert.deepEqual(saved.redoSteps, []);
    const redone: EditHistory = saved.withRedone(redoing, "r3");
    assert.deepEqual(redone.undoSteps, [other, redoing]);
    assert.deepEqual(redone.redoSteps, []);
    assert.equal(redone.revisionOf("train.yaml"), "r3");
  });

  it("keeps the revision of an undo whose step is no longer listed", () => {
    const step: EditStep = stepOf("train.yaml");
    const undone: EditHistory = EditHistory.EMPTY.withUndone(step, "r2");
    assert.deepEqual(undone.redoSteps, [step]);
    assert.equal(undone.revisionOf("train.yaml"), "r2");
  });
});

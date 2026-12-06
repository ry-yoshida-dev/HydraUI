import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileEditError, type ConfigFileContent, type FileEdit, type FileEntry } from "@hydra-ui/core";

import type { EditStep } from "@/domain/history/EditStep.js";
import { EditHistoryRunner } from "./EditHistoryRunner.js";
import type { HistoryTarget } from "./HistoryTarget.js";

// A session holding files in memory, writing `set` edits of top-level keys and counting revisions.
class FakeSession implements HistoryTarget {
  readonly files: Map<string, ConfigFileContent> = new Map();
  readonly saves: string[] = [];
  failure: string | undefined = undefined;
  private revision: number = 0;

  put(path: string, entries: readonly FileEntry[]): ConfigFileContent {
    this.revision += 1;
    const content: ConfigFileContent = { path, text: "", revision: `r${this.revision}`, entries, editScope: "full", doc: null };
    this.files.set(path, content);
    return content;
  }

  readFile(path: string): Promise<ConfigFileContent> {
    const content: ConfigFileContent | undefined = this.files.get(path);
    return content === undefined ? Promise.reject(new RangeError(`No file ${path}`)) : Promise.resolve(content);
  }

  editFile(path: string, revision: string, edits: readonly FileEdit[]): Promise<ConfigFileContent> {
    const current: ConfigFileContent | undefined = this.files.get(path);
    if (this.failure !== undefined) {
      return Promise.reject(new FileEditError(this.failure));
    }
    if (current === undefined || current.entries === null || current.revision !== revision) {
      return Promise.reject(new FileEditError("changed elsewhere"));
    }
    this.saves.push(path);
    const entries: readonly FileEntry[] = current.entries.map((entry: FileEntry): FileEntry => {
      const edit: FileEdit | undefined = edits.find(
        (candidate: FileEdit) => candidate.op === "set" && candidate.key.join(".") === entry.key,
      );
      return edit?.op === "set" && entry.kind === "value" ? { ...entry, value: edit.value } : entry;
    });
    return Promise.resolve(this.put(path, entries));
  }
}

function valueEntry(value: number): readonly FileEntry[] {
  return [{ kind: "value", key: "x", type: "integer", value, comment: null }];
}

function valueOf(session: FakeSession, path: string): unknown {
  const entry: FileEntry | undefined = session.files.get(path)?.entries?.[0];
  return entry?.kind === "value" ? entry.value : undefined;
}

// Save x from one value to another in a file, as a part would, and report it.
function saveStep(session: FakeSession, runner: EditHistoryRunner, path: string, from: number, to: number): EditStep {
  const base: ConfigFileContent = session.files.get(path) ?? session.put(path, valueEntry(from));
  const saved: ConfigFileContent = session.put(path, valueEntry(to));
  const step: EditStep = { path, before: valueEntry(from), after: valueEntry(to), summary: { kind: "several", count: 1 } };
  runner.record(step, base.revision, saved.revision);
  return step;
}

describe("EditHistoryRunner", () => {
  it("undoes and redoes steps, revealing their files", async () => {
    const session = new FakeSession();
    const revealed: string[] = [];
    const runner = new EditHistoryRunner(session, (path: string) => revealed.push(path));
    saveStep(session, runner, "a.yaml", 1, 2);
    saveStep(session, runner, "a.yaml", 2, 3);
    await runner.undo(2);
    assert.equal(valueOf(session, "a.yaml"), 1);
    assert.equal(runner.getState().undoSteps.length, 0);
    assert.equal(runner.getState().redoSteps.length, 2);
    await runner.redo(1);
    assert.equal(valueOf(session, "a.yaml"), 2);
    assert.deepEqual(revealed, ["a.yaml", "a.yaml", "a.yaml"]);
    assert.equal(runner.getState().problem, undefined);
  });

  it("forgets a file's steps once it changed elsewhere, telling why", async () => {
    const session = new FakeSession();
    const runner = new EditHistoryRunner(session, () => undefined);
    saveStep(session, runner, "a.yaml", 1, 2);
    session.put("a.yaml", valueEntry(9));
    await runner.undo(1);
    assert.deepEqual(runner.getState().problem, { kind: "changedElsewhere", path: "a.yaml" });
    assert.equal(runner.getState().undoSteps.length, 0);
    assert.equal(valueOf(session, "a.yaml"), 9);
  });

  it("keeps the step and tells the failure when saving fails", async () => {
    const session = new FakeSession();
    const runner = new EditHistoryRunner(session, () => undefined);
    saveStep(session, runner, "a.yaml", 1, 2);
    session.failure = "connection lost";
    await runner.undo(1);
    assert.deepEqual(runner.getState().problem, { kind: "failed", direction: "undo", message: "connection lost" });
    assert.equal(runner.getState().undoSteps.length, 1);
    runner.dismissProblem();
    assert.equal(runner.getState().problem, undefined);
  });

  it("holds back saves of the file while restoring it, and waits for saves in flight first", async () => {
    const session = new FakeSession();
    const runner = new EditHistoryRunner(session, () => undefined);
    const seen: (string | undefined)[] = [];
    runner.subscribe(() => seen.push(runner.isRestoring("a.yaml") ? "a.yaml" : undefined));
    saveStep(session, runner, "a.yaml", 1, 2);
    let finish: () => void = () => undefined;
    const inFlight: Promise<void> = new Promise<void>((resolve) => {
      finish = () => {
        saveStep(session, runner, "a.yaml", 2, 3);
        resolve();
      };
    });
    runner.track("a.yaml", inFlight);
    const undone: Promise<void> = runner.undo(1);
    assert.deepEqual(seen, []);
    finish();
    await undone;
    // The step the save in flight added is the one undone.
    assert.equal(valueOf(session, "a.yaml"), 2);
    assert.deepEqual(seen, ["a.yaml", undefined]);
    assert.equal(runner.isRestoring("a.yaml"), false);
  });

  it("does nothing with no step to undo", async () => {
    const session = new FakeSession();
    const runner = new EditHistoryRunner(session, () => undefined);
    await runner.undo(1);
    assert.equal(runner.getState().problem, undefined);
    assert.deepEqual(session.saves, []);
  });

  it("rejects a count that is not a positive integer", () => {
    const runner = new EditHistoryRunner(new FakeSession(), () => undefined);
    assert.throws(() => runner.undo(0), RangeError);
    assert.throws(() => runner.redo(1.5), RangeError);
    assert.throws(() => runner.undo(Number.NaN), RangeError);
  });

  it("keeps the same state object until something changes", () => {
    const session = new FakeSession();
    const runner = new EditHistoryRunner(session, () => undefined);
    const before = runner.getState();
    assert.equal(runner.getState(), before);
    saveStep(session, runner, "a.yaml", 1, 2);
    assert.notEqual(runner.getState(), before);
  });
});

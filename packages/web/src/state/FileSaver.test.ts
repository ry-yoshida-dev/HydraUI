import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DraftRefusal, FileEditError, type ConfigFileContent, type FileDraft, type FileEdit, type FileEntry } from "@hydra-ui/core";

import type { EditRecorder } from "./EditRecorder.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import { draftOf } from "./draftOf.js";
import { FileSaver } from "./FileSaver.js";
import type { SaveTarget } from "./SaveTarget.js";

interface Request {
  readonly path: string;
  readonly revision: string;
  readonly edits: readonly FileEdit[];
  readonly resolve: (content: ConfigFileContent) => void;
  readonly reject: (error: Error) => void;
}

// A session whose saves answer only when the test says so, telling its listeners first as the real one does.
class FakeSession implements SaveTarget {
  readonly requests: Request[] = [];
  private readonly listeners: Set<(content: ConfigFileContent) => void> = new Set();
  private revision: number = 1;

  editFile(path: string, revision: string, edits: readonly FileEdit[]): Promise<ConfigFileContent> {
    return new Promise<ConfigFileContent>((resolve, reject) => {
      this.requests.push({ path, revision, edits, resolve, reject });
    });
  }

  subscribeFileSaves(listener: (content: ConfigFileContent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Answer the oldest save with the keys it asked for. */
  async answer(): Promise<ConfigFileContent> {
    const request: Request | undefined = this.requests.shift();
    if (request === undefined) {
      throw new RangeError("No save is waiting");
    }
    this.revision += 1;
    const saved: ConfigFileContent = contentOf(request.path, `r${this.revision}`, applied(request.edits));
    for (const listener of this.listeners) {
      listener(saved);
    }
    request.resolve(saved);
    await settle();
    return saved;
  }

  async fail(message: string): Promise<void> {
    const request: Request | undefined = this.requests.shift();
    if (request === undefined) {
      throw new RangeError("No save is waiting");
    }
    request.reject(new FileEditError(message));
    await settle();
  }

  // Tell the listeners of a save made elsewhere, such as an undo.
  saveElsewhere(content: ConfigFileContent): void {
    for (const listener of this.listeners) {
      listener(content);
    }
  }
}

class FakeRecorder implements EditRecorder {
  readonly steps: EditStep[] = [];
  restoring: string | undefined = undefined;
  private readonly listeners: Set<() => void> = new Set();

  readonly record = (step: EditStep): void => {
    this.steps.push(step);
  };
  readonly track = (): void => undefined;
  readonly isRestoring = (path: string): boolean => this.restoring === path;
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  setRestoring(path: string | undefined): void {
    this.restoring = path;
    for (const listener of this.listeners) {
      listener();
    }
  }
}

// A recorder that throws when told of a save, as a fault of the program would.
class BrokenRecorder extends FakeRecorder {
  override readonly record = (): void => {
    throw new TypeError("recorder broke");
  };
}

// The saved keys are the `set` edits written as integer values, enough to tell saves apart.
function applied(edits: readonly FileEdit[]): readonly FileEntry[] {
  return edits.flatMap((edit: FileEdit): FileEntry[] =>
    edit.op === "set" ? [{ kind: "value", key: edit.key.join("."), type: "integer", value: edit.value, comment: null }] : [],
  );
}

function contentOf(path: string, revision: string, entries: readonly FileEntry[]): ConfigFileContent {
  return { path, text: "", revision, entries, editScope: "full", doc: null };
}

function setTo(key: string, value: number): (draft: FileDraft) => FileDraft {
  return (draft: FileDraft) => draft.withValue([key], "integer", value);
}

function shownValue(saver: FileSaver, shown: ConfigFileContent, key: string): unknown {
  const base: ConfigFileContent = saver.stateOf(shown.path).base ?? shown;
  const entry: FileEntry | undefined = draftOf(base, saver.stateOf(shown.path).changes).entries.find(
    (candidate: FileEntry) => candidate.key === key,
  );
  return entry?.kind === "value" ? entry.value : undefined;
}

async function settle(): Promise<void> {
  await new Promise<void>((resolve) => setImmediate(resolve));
}

const A: ConfigFileContent = contentOf("a.yaml", "a1", [{ kind: "value", key: "x", type: "integer", value: 1, comment: null }]);
const B: ConfigFileContent = contentOf("b.yaml", "b1", [{ kind: "value", key: "y", type: "integer", value: 1, comment: null }]);

describe("FileSaver", () => {
  it("sends a change at once and the changes made meanwhile together after it", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    const stop = saver.start(undefined);
    assert.equal(saver.change(A, setTo("x", 2)), undefined);
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saving");
    saver.change(A, setTo("x", 3));
    saver.change(A, setTo("x", 4));
    assert.equal(session.requests.length, 1);
    assert.equal(shownValue(saver, A, "x"), 4);
    await session.answer();
    assert.equal(session.requests.length, 1);
    assert.equal(session.requests[0]?.revision, "r2");
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
    assert.deepEqual(saver.stateOf("a.yaml").changes, []);
    stop();
  });

  it("keeps saving a file in the background while another is edited", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    saver.change(A, setTo("x", 3));
    // Another file is opened and edited while the first save of a.yaml is in flight.
    saver.change(B, setTo("y", 5));
    assert.deepEqual(
      session.requests.map((request: Request) => request.path),
      ["a.yaml", "b.yaml"],
    );
    await session.answer();
    // The change of a.yaml made meanwhile is still sent, though a.yaml is no longer shown.
    assert.deepEqual(
      session.requests.map((request: Request) => request.path),
      ["b.yaml", "a.yaml"],
    );
    await session.answer();
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
    assert.equal(saver.stateOf("b.yaml").progress.kind, "saved");
  });

  it("keeps a failed file's changes and failure while another file is shown, and sends them again on retry", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    saver.change(B, setTo("y", 5));
    await session.fail("connection lost");
    await session.answer();
    assert.deepEqual(saver.stateOf("a.yaml").progress, { kind: "failed", message: "connection lost" });
    assert.equal(shownValue(saver, A, "x"), 2);
    saver.retry("a.yaml");
    assert.equal(session.requests[0]?.path, "a.yaml");
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
  });

  it("drops changes during a save, ignoring its failure and showing nothing of it again", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    saver.change(A, setTo("x", 3));
    saver.discard("a.yaml");
    assert.deepEqual(saver.stateOf("a.yaml").changes, []);
    await session.fail("changed elsewhere");
    assert.equal(saver.stateOf("a.yaml").progress.kind, "idle");
    assert.equal(session.requests.length, 0);
  });

  it("makes changes after dropping on the file the dropped save left", async () => {
    const session = new FakeSession();
    const recorder = new FakeRecorder();
    const saver = new FileSaver(session);
    saver.start(recorder);
    saver.change(A, setTo("x", 2));
    saver.discard("a.yaml");
    saver.change(A, setTo("x", 7));
    assert.equal(session.requests.length, 1);
    const dropped: ConfigFileContent = await session.answer();
    // The dropped save landed, so it can still be undone, and the new change goes on top of it.
    assert.equal(recorder.steps.length, 1);
    assert.equal(session.requests[0]?.revision, dropped.revision);
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
  });

  it("refuses a change the keys cannot take, saving nothing", () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    const refusal: Error | undefined = saver.change(A, (draft: FileDraft) => draft.withValue(["missing"], "integer", 1));
    assert.ok(refusal instanceof DraftRefusal);
    assert.equal(session.requests.length, 0);
    assert.equal(saver.stateOf("a.yaml").progress.kind, "idle");
  });

  it("refuses changes to a file that is not a mapping of keys", () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    const scalar: ConfigFileContent = { ...A, entries: null };
    const refusal: Error | undefined = saver.change(scalar, setTo("x", 2));
    assert.ok(refusal instanceof DraftRefusal);
    assert.equal(refusal.message, "a.yaml is not a mapping of keys, so its keys cannot be changed");
    assert.equal(session.requests.length, 0);
  });

  it("waits while the recorder restores the file, then sends on top of what it saved", async () => {
    const session = new FakeSession();
    const recorder = new FakeRecorder();
    const saver = new FileSaver(session);
    saver.start(recorder);
    recorder.setRestoring("a.yaml");
    saver.change(A, setTo("x", 2));
    assert.equal(session.requests.length, 0);
    session.saveElsewhere(contentOf("a.yaml", "undone", A.entries ?? []));
    recorder.setRestoring(undefined);
    assert.equal(session.requests[0]?.revision, "undone");
    await session.answer();
    assert.equal(recorder.steps.length, 1);
  });

  it("keeps the changes waiting when started again with another recorder, reporting to it from then on", async () => {
    const session = new FakeSession();
    const first = new FakeRecorder();
    const second = new FakeRecorder();
    const saver = new FileSaver(session);
    const stop = saver.start(first);
    first.setRestoring("a.yaml");
    saver.change(A, setTo("x", 2));
    assert.equal(session.requests.length, 0);
    stop();
    saver.start(second);
    assert.equal(session.requests.length, 1);
    await session.answer();
    assert.equal(first.steps.length, 0);
    assert.equal(second.steps.length, 1);
  });

  it("keeps the same state object until the file's changes change", () => {
    const saver = new FileSaver(new FakeSession());
    assert.equal(saver.stateOf("a.yaml"), saver.stateOf("a.yaml"));
    const before = saver.stateOf("a.yaml");
    saver.change(A, setTo("x", 2));
    assert.notEqual(saver.stateOf("a.yaml"), before);
  });

  it("makes the changes of a failed save on a save of the file made elsewhere, and sends them on it on retry", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    await session.fail("changed elsewhere");
    session.saveElsewhere(contentOf("a.yaml", "elsewhere", A.entries ?? []));
    assert.equal(saver.stateOf("a.yaml").base?.revision, "elsewhere");
    assert.equal(session.requests.length, 0);
    saver.retry("a.yaml");
    assert.equal(session.requests[0]?.revision, "elsewhere");
  });

  it("drops changes that cancel out without saving, leaving nothing to save", () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    assert.equal(saver.change(A, setTo("x", 1)), undefined);
    assert.equal(session.requests.length, 0);
    assert.deepEqual(saver.stateOf("a.yaml").changes, []);
    assert.equal(saver.stateOf("a.yaml").progress.kind, "idle");
  });

  it("drops the changes of a failed save, saving nothing", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    await session.fail("connection lost");
    saver.discard("a.yaml");
    assert.deepEqual(saver.stateOf("a.yaml"), { base: undefined, changes: [], progress: { kind: "idle" } });
    saver.retry("a.yaml");
    assert.equal(session.requests.length, 0);
  });

  it("does nothing on retry when no save failed, nor sends again while one is in flight", async () => {
    const session = new FakeSession();
    const saver = new FileSaver(session);
    saver.start(undefined);
    const before = saver.stateOf("a.yaml");
    saver.retry("a.yaml");
    assert.equal(saver.stateOf("a.yaml"), before);
    saver.change(A, setTo("x", 2));
    saver.retry("a.yaml");
    assert.equal(session.requests.length, 1);
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
  });

  it("keeps its state right when reporting a save throws, and tells the fault", async () => {
    const session = new FakeSession();
    const faults: unknown[] = [];
    const saver = new FileSaver(session, (error: unknown) => faults.push(error));
    saver.start(new BrokenRecorder());
    saver.change(A, setTo("x", 2));
    saver.change(A, setTo("x", 3));
    const first: ConfigFileContent = await session.answer();
    assert.ok(faults[0] instanceof TypeError);
    // The changes made meanwhile are sent on the file as saved, not on the revision before it.
    assert.equal(session.requests.length, 1);
    assert.equal(session.requests[0]?.revision, first.revision);
    await session.answer();
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
  });

  it("keeps its state right when a listener throws", async () => {
    const session = new FakeSession();
    const faults: unknown[] = [];
    const saver = new FileSaver(session, (error: unknown) => faults.push(error));
    saver.start(undefined);
    saver.change(A, setTo("x", 2));
    let isBroken: boolean = true;
    saver.subscribe(() => {
      if (isBroken) {
        isBroken = false;
        throw new TypeError("listener broke");
      }
    });
    await session.answer();
    assert.equal(faults.length, 1);
    assert.equal(saver.stateOf("a.yaml").progress.kind, "saved");
    saver.change(A, setTo("x", 4));
    assert.equal(session.requests.length, 1);
  });
});

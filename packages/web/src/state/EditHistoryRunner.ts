import { FileDraft, type ConfigFileContent, type FileEntry, type UnsavableChange, type Unsubscribe } from "@hydra-ui/core";

import { EditHistory } from "@/domain/history/EditHistory.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import type { HistoryProblem } from "@/domain/history/HistoryProblem.js";
import type { EditHistoryState } from "./EditHistoryState.js";
import type { EditRecorder } from "./EditRecorder.js";
import type { HistoryTarget } from "./HistoryTarget.js";

type Direction = "undo" | "redo";

/**
 * One history of the saves of every file a panel edits, and the undo and redo of them. Undoing a step saves the file's
 * keys as they were before it, and redoing saves them as they were after. The file is read first: if it is not at the
 * revision the history last left it at, it changed somewhere else and its steps are forgotten instead. Keys and
 * references come back where they were, with their comments; if the edits cannot write the change exactly, as for a
 * reference selecting several options, it is left as it is. Undo and redo run one at a time; each waits for the saves
 * of its file in flight, and other saves of that file wait for it.
 */
export class EditHistoryRunner implements EditRecorder {
  private history: EditHistory = EditHistory.EMPTY;
  private state: EditHistoryState = { undoSteps: [], redoSteps: [], problem: undefined };
  private queue: Promise<void> = Promise.resolve();
  private readonly inFlight: Map<string, Set<Promise<unknown>>> = new Map();
  private restoring: string | undefined = undefined;
  private readonly restoringListeners: Set<() => void> = new Set();
  private readonly stateListeners: Set<() => void> = new Set();

  /**
   * @param session - Session the files are read and saved through.
   * @param onReveal - Called with the file of each step undone or redone, to show it.
   */
  constructor(
    private readonly session: HistoryTarget,
    private readonly onReveal: (path: string) => void,
  ) {}

  /** The steps and the last problem; the same object until they change. */
  readonly getState = (): EditHistoryState => this.state;

  /**
   * Be told whenever {@link EditHistoryRunner.getState} changes.
   *
   * @param listener - Called after each change.
   * @returns A function removing the listener.
   */
  readonly subscribeState = (listener: () => void): Unsubscribe => {
    this.stateListeners.add(listener);
    return () => {
      this.stateListeners.delete(listener);
    };
  };

  readonly record = (step: EditStep, baseRevision: string, revision: string): void => {
    this.change((current: EditHistory) => current.withRecorded(step, baseRevision, revision));
  };

  readonly track = (path: string, save: Promise<unknown>): void => {
    const saves: Set<Promise<unknown>> = this.inFlight.get(path) ?? new Set();
    this.inFlight.set(path, saves.add(save));
    const forget = (): void => {
      saves.delete(save);
    };
    save.then(forget, forget);
  };

  readonly isRestoring = (path: string): boolean => this.restoring === path;

  readonly subscribe = (listener: () => void): Unsubscribe => {
    this.restoringListeners.add(listener);
    return () => {
      this.restoringListeners.delete(listener);
    };
  };

  /**
   * Undo the latest steps, after any undo or redo asked for before.
   *
   * @param count - Number of steps.
   * @returns A promise settled once done or stopped; it never rejects, a problem is kept in the state instead.
   * @throws {@link RangeError} If the count is not a positive integer.
   */
  undo(count: number): Promise<void> {
    return this.run("undo", count);
  }

  /**
   * Make the latest steps undone again, after any undo or redo asked for before.
   *
   * @param count - Number of steps.
   * @returns A promise settled once done or stopped; it never rejects, a problem is kept in the state instead.
   * @throws {@link RangeError} If the count is not a positive integer.
   */
  redo(count: number): Promise<void> {
    return this.run("redo", count);
  }

  /** Forget why the last undo or redo stopped. */
  readonly dismissProblem = (): void => {
    this.setProblem(undefined);
  };

  private run(direction: Direction, count: number): Promise<void> {
    if (!Number.isInteger(count) || count < 1) {
      throw new RangeError(`Number of steps to ${direction} must be a positive integer: ${count}`);
    }
    this.setProblem(undefined);
    this.queue = this.queue.then(async () => {
      for (let moved: number = 0; moved < count; moved++) {
        if (!(await this.move(direction))) {
          return;
        }
      }
    });
    return this.queue;
  }

  // Waits for every save in flight, which may add a step, then holds back the saves of the next step's file.
  private async claimStep(direction: Direction): Promise<EditStep | undefined> {
    for (;;) {
      await Promise.allSettled([...this.inFlight.values()].flatMap((saves: Set<Promise<unknown>>) => [...saves]));
      const steps: readonly EditStep[] = direction === "undo" ? this.history.undoSteps : this.history.redoSteps;
      const step: EditStep | undefined = steps.at(-1);
      if (step === undefined || (this.inFlight.get(step.path)?.size ?? 0) === 0) {
        this.setRestoring(step?.path);
        return step;
      }
    }
  }

  private async move(direction: Direction): Promise<boolean> {
    const step: EditStep | undefined = await this.claimStep(direction);
    if (step === undefined) {
      return false;
    }
    try {
      this.onReveal(step.path);
      const current: ConfigFileContent = await this.session.readFile(step.path);
      if (current.revision !== this.history.revisionOf(step.path) || current.entries === null) {
        this.change((history: EditHistory) => history.withoutFile(step.path));
        this.setProblem({ kind: "changedElsewhere", path: step.path });
        return false;
      }
      const target: readonly FileEntry[] = direction === "undo" ? step.before : step.after;
      const draft: FileDraft = new FileDraft(current.entries, target, current.editScope);
      const blocking: readonly string[] = keysOf(draft.unsavableChanges);
      if (blocking.length > 0) {
        this.setProblem({ kind: "cannotRestore", direction, path: step.path, keys: blocking });
        return false;
      }
      const saved: ConfigFileContent =
        draft.edits.length === 0 ? current : await this.session.editFile(step.path, current.revision, draft.edits);
      this.change((history: EditHistory) =>
        direction === "undo" ? history.withUndone(step, saved.revision) : history.withRedone(step, saved.revision),
      );
      return true;
    } catch (error: unknown) {
      this.setProblem({ kind: "failed", direction, message: error instanceof Error ? error.message : String(error) });
      return false;
    } finally {
      this.setRestoring(undefined);
    }
  }

  private change(next: (current: EditHistory) => EditHistory): void {
    this.history = next(this.history);
    this.state = { undoSteps: this.history.undoSteps, redoSteps: this.history.redoSteps, problem: this.state.problem };
    this.notify(this.stateListeners);
  }

  private setProblem(problem: HistoryProblem | undefined): void {
    if (problem === this.state.problem) {
      return;
    }
    this.state = { ...this.state, problem };
    this.notify(this.stateListeners);
  }

  private setRestoring(path: string | undefined): void {
    if (path === this.restoring) {
      return;
    }
    this.restoring = path;
    this.notify(this.restoringListeners);
  }

  private notify(listeners: ReadonlySet<() => void>): void {
    for (const listener of listeners) {
      listener();
    }
  }
}

function keysOf(changes: readonly UnsavableChange[]): readonly string[] {
  return [...new Set(changes.map((change: UnsavableChange) => change.key.join(".")))];
}

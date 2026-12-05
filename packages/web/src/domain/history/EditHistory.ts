import type { EditStep } from "./EditStep.js";

/**
 * Saves that can be undone, the latest last, and the ones undone that can be made again, the latest undone last, with
 * the revision each of their files was last known to be at. Each change returns a new history.
 */
export class EditHistory {
  static readonly EMPTY: EditHistory = new EditHistory([], [], new Map());

  private constructor(
    readonly undoSteps: readonly EditStep[],
    readonly redoSteps: readonly EditStep[],
    private readonly revisions: ReadonlyMap<string, string>,
  ) {}

  /**
   * Revision a file was left at by the last save, undo or redo of the history; another one means it changed elsewhere.
   *
   * @param path - The file.
   * @returns The revision, or undefined for a file the history holds nothing of.
   */
  revisionOf(path: string): string | undefined {
    return this.revisions.get(path);
  }

  /**
   * Add a save; what was undone can no longer be made again. When the file was not at the revision the history knew
   * before the save, it changed elsewhere in between, so its earlier steps are forgotten.
   *
   * @param step - The save.
   * @param baseRevision - Revision of the file the save was made on.
   * @param revision - Revision of the file after the save.
   * @returns The new history.
   */
  withRecorded(step: EditStep, baseRevision: string, revision: string): EditHistory {
    const known: string | undefined = this.revisions.get(step.path);
    const kept: readonly EditStep[] =
      known === undefined || known === baseRevision ? this.undoSteps : this.undoSteps.filter((other: EditStep) => other.path !== step.path);
    return new EditHistory([...kept, step], [], new Map(this.revisions).set(step.path, revision));
  }

  /**
   * Move a step that was undone to the ones that can be made again. The step is taken off the steps to undo if it is
   * still there; the undo was saved either way, so its revision is kept.
   *
   * @param step - The step undone.
   * @param revision - Revision of the file after undoing it.
   * @returns The new history.
   */
  withUndone(step: EditStep, revision: string): EditHistory {
    return new EditHistory(
      this.undoSteps.filter((candidate: EditStep) => candidate !== step),
      [...this.redoSteps.filter((candidate: EditStep) => candidate !== step), step],
      new Map(this.revisions).set(step.path, revision),
    );
  }

  /**
   * Move a step that was made again to the ones that can be undone. A save of another file while it was being made
   * again drops what can be made again, this step included; the step was saved either way, so it can be undone and its
   * revision is kept.
   *
   * @param step - The step made again.
   * @param revision - Revision of the file after making it again.
   * @returns The new history.
   */
  withRedone(step: EditStep, revision: string): EditHistory {
    return new EditHistory(
      [...this.undoSteps.filter((candidate: EditStep) => candidate !== step), step],
      this.redoSteps.filter((candidate: EditStep) => candidate !== step),
      new Map(this.revisions).set(step.path, revision),
    );
  }

  /**
   * Forget every step of a file, as after it was changed somewhere else.
   *
   * @param path - The file.
   * @returns The new history.
   */
  withoutFile(path: string): EditHistory {
    const isOther = (step: EditStep): boolean => step.path !== path;
    const revisions = new Map(this.revisions);
    revisions.delete(path);
    return new EditHistory(this.undoSteps.filter(isOther), this.redoSteps.filter(isOther), revisions);
  }
}

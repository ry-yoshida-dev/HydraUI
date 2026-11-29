import type { EditStep } from "./EditStep.js";

/**
 * Saves that can be undone, the latest last, and the ones undone that can be made again, the latest undone last. Each
 * change returns a new history.
 */
export class EditHistory {
  static readonly EMPTY: EditHistory = new EditHistory([], []);

  constructor(
    readonly undoSteps: readonly EditStep[],
    readonly redoSteps: readonly EditStep[],
  ) {}

  /**
   * Add a save; what was undone can no longer be made again.
   *
   * @param step - The save.
   * @returns The new history.
   */
  withRecorded(step: EditStep): EditHistory {
    return new EditHistory([...this.undoSteps, step], []);
  }

  /**
   * Move a step that was undone to the ones that can be made again.
   *
   * @param step - The step, one of {@link EditHistory.undoSteps}.
   * @param revision - Revision of the file after undoing it.
   * @returns The new history.
   * @throws {@link RangeError} If the step is not one that can be undone.
   */
  withUndone(step: EditStep, revision: string): EditHistory {
    if (!this.undoSteps.includes(step)) {
      throw new RangeError(`The change of ${step.path} cannot be undone`);
    }
    return new EditHistory(
      this.undoSteps.filter((candidate: EditStep) => candidate !== step),
      [...this.redoSteps, { ...step, revision }],
    );
  }

  /**
   * Move a step that was made again to the ones that can be undone.
   *
   * @param step - The step, one of {@link EditHistory.redoSteps}.
   * @param revision - Revision of the file after making it again.
   * @returns The new history.
   * @throws {@link RangeError} If the step is not one that can be made again.
   */
  withRedone(step: EditStep, revision: string): EditHistory {
    if (!this.redoSteps.includes(step)) {
      throw new RangeError(`The change of ${step.path} cannot be made again`);
    }
    return new EditHistory(
      [...this.undoSteps, { ...step, revision }],
      this.redoSteps.filter((candidate: EditStep) => candidate !== step),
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
    return new EditHistory(this.undoSteps.filter(isOther), this.redoSteps.filter(isOther));
  }
}

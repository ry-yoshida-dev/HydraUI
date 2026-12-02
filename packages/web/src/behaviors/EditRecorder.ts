import type { EditStep } from "@/domain/history/EditStep.js";

/**
 * Where a part reports its saves so that they can be undone, and learns when an undo or redo is saving a file, so that
 * saves of one file never overlap; see {@link useEditHistory}.
 */
export interface EditRecorder {
  /**
   * Add a save made; what was undone can no longer be made again.
   *
   * @param step - The save.
   * @param baseRevision - Revision of the file the save was made on.
   * @param revision - Revision of the file as saved.
   */
  readonly record: (step: EditStep, baseRevision: string, revision: string) => void;
  /** Make undo and redo of a file wait for a save of it still in flight, which may add a step. */
  readonly track: (path: string, save: Promise<unknown>) => void;
  /** Whether an undo or redo is reading or saving the file; other saves of it wait meanwhile. */
  readonly isRestoring: (path: string) => boolean;
  /** Be told when {@link EditRecorder.isRestoring} changes; returns a function removing the listener. */
  readonly subscribe: (listener: () => void) => () => void;
}

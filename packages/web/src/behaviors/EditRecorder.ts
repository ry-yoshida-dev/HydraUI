import type { EditStep } from "@/domain/history/EditStep.js";

/**
 * Where a part reports its saves so that they can be undone, see {@link useEditHistory}.
 */
export interface EditRecorder {
  /** Add a save made; what was undone can no longer be made again. */
  readonly record: (step: EditStep) => void;
  /** Make undo and redo wait for a save still in flight, which may add a step. */
  readonly track: (save: Promise<unknown>) => void;
}

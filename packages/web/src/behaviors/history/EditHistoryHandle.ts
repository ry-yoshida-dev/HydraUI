import type { EditStep } from "@/domain/history/EditStep.js";
import type { EditRecorder } from "@/state/EditRecorder.js";
import type { HistoryProblem } from "@/domain/history/HistoryProblem.js";

/**
 * Undo and redo across every file of a panel, see {@link useEditHistory}.
 */
export interface EditHistoryHandle {
  /** Steps that can be undone, the latest last. */
  readonly undoSteps: readonly EditStep[];
  /** Steps that can be made again, the latest undone last. */
  readonly redoSteps: readonly EditStep[];
  /** Why the last undo or redo stopped; undefined after one that worked. */
  readonly problem: HistoryProblem | undefined;
  /** Undo the latest steps, one by default; throws a `RangeError` for a count that is not a positive integer. */
  readonly undo: (count?: number) => void;
  /** Make the latest step undone again. */
  readonly redo: () => void;
  readonly dismissProblem: () => void;
  /** Hand to each part that saves; it does not change between renders. */
  readonly recorder: EditRecorder;
}

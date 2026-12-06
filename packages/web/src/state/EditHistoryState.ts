import type { EditStep } from "@/domain/history/EditStep.js";
import type { HistoryProblem } from "@/domain/history/HistoryProblem.js";

/**
 * Steps of an {@link EditHistoryRunner} and why its last undo or redo stopped.
 */
export interface EditHistoryState {
  /** Steps that can be undone, the latest last. */
  readonly undoSteps: readonly EditStep[];
  /** Steps that can be made again, the latest undone last. */
  readonly redoSteps: readonly EditStep[];
  /** Why the last undo or redo stopped; undefined after one that worked. */
  readonly problem: HistoryProblem | undefined;
}

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { HistoryProblem } from "./HistoryProblem.js";

/**
 * Why an undo or redo stopped, in words.
 *
 * @param problem - The problem.
 * @param labels - Text of the part.
 * @returns The text.
 */
export function historyProblemTextOf(problem: HistoryProblem, labels: ExplorerLabels): string {
  switch (problem.kind) {
    case "changedElsewhere":
      return labels.historyChangedElsewhere(problem.path);
    case "cannotRestore":
      return problem.direction === "undo" ? labels.cannotUndo(problem.path, problem.keys) : labels.cannotRedo(problem.path, problem.keys);
    case "failed":
      return problem.direction === "undo" ? labels.undoFailed(problem.message) : labels.redoFailed(problem.message);
    default: {
      const unreachable: never = problem;
      throw new TypeError(`Unknown history problem: ${JSON.stringify(unreachable)}`);
    }
  }
}

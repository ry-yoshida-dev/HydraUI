/**
 * Why a change could not be undone or made again.
 */
export type HistoryProblem =
  /** The file changed somewhere else since, so its steps were forgotten. */
  | { readonly kind: "changedElsewhere"; readonly path: string }
  /** Reading or saving the file failed. */
  | { readonly kind: "failed"; readonly direction: "undo" | "redo"; readonly message: string };

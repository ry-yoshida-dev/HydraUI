/**
 * Why a change could not be undone or made again.
 */
export type HistoryProblem =
  /** The file changed somewhere else since, so its steps were forgotten. */
  | { readonly kind: "changedElsewhere"; readonly path: string }
  /** The change holds comments or references the edits cannot write exactly, so it was left as it is. */
  | { readonly kind: "cannotRestore"; readonly direction: "undo" | "redo"; readonly path: string; readonly keys: readonly string[] }
  /** Reading or saving the file failed. */
  | { readonly kind: "failed"; readonly direction: "undo" | "redo"; readonly message: string };

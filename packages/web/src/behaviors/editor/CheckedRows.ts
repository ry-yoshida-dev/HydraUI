import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";

/**
 * Rows of the level shown checked for deletion, see {@link useCheckedRows}.
 */
export interface CheckedRows {
  /** Rows checked, only of keys and references the level still has. */
  readonly entries: readonly CheckedEntry[];
  readonly check: (entry: CheckedEntry, isChecked: boolean) => void;
  /** Uncheck every row. */
  readonly clear: () => void;
}

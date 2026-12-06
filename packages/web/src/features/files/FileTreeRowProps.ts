import type { TreeRow } from "@/domain/tree/TreeRow.js";

/**
 * Props of {@link FileTreeRow}.
 */
export interface FileTreeRowProps {
  readonly row: TreeRow;
  /** Whether the row is the one of the tree that Tab stops at. */
  readonly isTabStop: boolean;
  readonly selectedFile: string | undefined;
  readonly onSelectFile: ((path: string) => void) | undefined;
  /** Whether a directory's entries are shown. */
  readonly isExpanded: boolean;
  /** Folds or unfolds a directory; undefined while directories cannot be folded, as while filtering. */
  readonly onToggle: ((path: string) => void) | undefined;
  /** Called when the row takes the focus. */
  readonly onFocus: (path: string) => void;
  /** Filter text to mark in names. */
  readonly query: string;
}

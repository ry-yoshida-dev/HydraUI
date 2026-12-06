import type { FileTreeNode } from "@hydra-ui/core";

/**
 * Props of {@link FileTreeBranch}.
 */
export interface FileTreeBranchProps {
  readonly entry: FileTreeNode;
  /** Number of directories above the entry. */
  readonly depth: number;
  readonly selectedFile: string | undefined;
  readonly onSelectFile: ((path: string) => void) | undefined;
  /** Paths of the directories folded. */
  readonly collapsed: ReadonlySet<string>;
  /** Folds or unfolds a directory; undefined while directories cannot be folded, as while filtering. */
  readonly onToggle: ((path: string) => void) | undefined;
  /** Filter text to mark in names. */
  readonly query: string;
}

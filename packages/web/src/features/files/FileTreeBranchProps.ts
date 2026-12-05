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
  readonly onToggle: (path: string) => void;
  /** Filter text to mark in names. */
  readonly query: string;
}

import type { FileTreeNode } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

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
  readonly labels: ExplorerLabels;
}

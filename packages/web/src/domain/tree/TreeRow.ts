import type { FileTreeNode } from "@hydra-ui/core";

/**
 * Row of the file tree as shown: one file or directory whose directories above are all open.
 */
export interface TreeRow {
  readonly node: FileTreeNode;
  /** Depth of the row, 1 at the top of the tree. */
  readonly level: number;
  /** Path of the directory holding the row; undefined at the top of the tree. */
  readonly parentPath: string | undefined;
  /** Place of the row among the entries of its directory, from 1. */
  readonly position: number;
  /** Number of entries of its directory. */
  readonly setSize: number;
}

import type { FileTreeNode } from "@hydra-ui/core";

import type { TreeRow } from "./TreeRow.js";

/**
 * Rows of a file tree in the order shown, leaving out the entries of folded directories.
 *
 * @param tree - Entries at the top of the tree.
 * @param collapsed - Paths of the folded directories.
 * @returns The rows, top to bottom.
 */
export function visibleTreeRowsOf(tree: readonly FileTreeNode[], collapsed: ReadonlySet<string>): readonly TreeRow[] {
  const rows: TreeRow[] = [];
  const visit = (entries: readonly FileTreeNode[], level: number, parentPath: string | undefined): void => {
    entries.forEach((node: FileTreeNode, index: number) => {
      rows.push({ node, level, parentPath, position: index + 1, setSize: entries.length });
      if (node.kind === "directory" && !collapsed.has(node.path)) {
        visit(node.children, level + 1, node.path);
      }
    });
  };
  visit(tree, 1, undefined);
  return rows;
}

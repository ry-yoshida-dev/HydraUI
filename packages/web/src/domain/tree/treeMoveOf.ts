import type { TreeMove } from "./TreeMove.js";
import type { TreeRow } from "./TreeRow.js";

/** A key that types one letter or digit, as `KeyboardEvent.key` names it. */
const TYPED_KEY: RegExp = /^[\p{L}\p{N}]$/u;

/**
 * What a key does on a row of the file tree, as in a file manager: ↑ and ↓ move to the row above and below, Home and End
 * to the first and last, → unfolds a folded directory or else moves to its first entry, ← folds an open directory or
 * else moves to the directory holding the row, and a letter or digit moves to the next row whose name starts with it.
 * Where directories cannot be folded, → and ← only move.
 *
 * @param rows - Rows as shown, from {@link visibleTreeRowsOf}.
 * @param path - Path of the row with the focus.
 * @param key - The key pressed, as `KeyboardEvent.key`.
 * @param canFold - Whether directories can be folded now.
 * @returns What the key does; undefined where it does nothing, such as a key the tree does not use or a row not shown.
 */
export function treeMoveOf(rows: readonly TreeRow[], path: string, key: string, canFold: boolean): TreeMove | undefined {
  const index: number = rows.findIndex((row: TreeRow) => row.node.path === path);
  const row: TreeRow | undefined = rows[index];
  if (row === undefined) {
    return undefined;
  }
  const focusAt = (at: number): TreeMove | undefined => {
    const target: TreeRow | undefined = rows[at];
    return target === undefined || at === index ? undefined : { kind: "focus", path: target.node.path };
  };
  const isOpenDirectory: boolean = row.node.kind === "directory" && rows[index + 1]?.parentPath === row.node.path;
  switch (key) {
    case "ArrowDown":
      return focusAt(index + 1);
    case "ArrowUp":
      return focusAt(index - 1);
    case "Home":
      return focusAt(0);
    case "End":
      return focusAt(rows.length - 1);
    case "ArrowRight":
      if (row.node.kind !== "directory") {
        return undefined;
      }
      if (isOpenDirectory) {
        return focusAt(index + 1);
      }
      return canFold && row.node.children.length > 0 ? { kind: "expand", path: row.node.path } : undefined;
    case "ArrowLeft": {
      if (isOpenDirectory && canFold) {
        return { kind: "collapse", path: row.node.path };
      }
      const parentPath: string | undefined = row.parentPath;
      return parentPath === undefined ? undefined : { kind: "focus", path: parentPath };
    }
    default:
      return typedMoveOf(rows, index, key);
  }
}

/** Move to the next row, after the one at `index` and round to the top, whose name starts with a typed letter or digit. */
function typedMoveOf(rows: readonly TreeRow[], index: number, key: string): TreeMove | undefined {
  if (!TYPED_KEY.test(key)) {
    return undefined;
  }
  const typed: string = key.toLocaleLowerCase();
  for (let step: number = 1; step < rows.length; step += 1) {
    const candidate: TreeRow | undefined = rows[(index + step) % rows.length];
    if (candidate?.node.name.toLocaleLowerCase().startsWith(typed) === true) {
      return { kind: "focus", path: candidate.node.path };
    }
  }
  return undefined;
}

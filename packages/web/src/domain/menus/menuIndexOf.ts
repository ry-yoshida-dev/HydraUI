import type { MenuMove } from "./MenuMove.js";

/**
 * Item of a menu a move goes to. With no item focused, the next is the first and the previous the last. Moving past
 * an end goes round to the other end when wrapping, and otherwise stays at the end.
 *
 * @param move - The move.
 * @param current - Index of the item focused; -1 when none is.
 * @param count - Number of items.
 * @param isWrapping - Whether moving past an end goes round to the other.
 * @returns Index of the item to focus, or undefined for a menu with no items.
 * @throws {@link RangeError} If the count is not a non-negative integer, or the index is not -1 or one of an item.
 */
export function menuIndexOf(move: MenuMove, current: number, count: number, isWrapping: boolean): number | undefined {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`Item count must be a non-negative integer: ${count}`);
  }
  if (!Number.isInteger(current) || current < -1 || current >= count) {
    throw new RangeError(`Focused item must be -1 or an index below ${count}: ${current}`);
  }
  if (count === 0) {
    return undefined;
  }
  const last: number = count - 1;
  switch (move) {
    case "first":
      return 0;
    case "last":
      return last;
    case "next":
      if (current === -1) {
        return 0;
      }
      return current === last ? (isWrapping ? 0 : last) : current + 1;
    case "previous":
      if (current === -1) {
        return last;
      }
      return current === 0 ? (isWrapping ? last : 0) : current - 1;
    default: {
      const unreachable: never = move;
      throw new TypeError(`Unknown menu move: ${String(unreachable)}`);
    }
  }
}

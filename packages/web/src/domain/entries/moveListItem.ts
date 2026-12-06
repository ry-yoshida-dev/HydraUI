import type { JsonValue } from "@hydra-ui/core";

/**
 * Items of a list with one moved to another place, the others keeping their order.
 *
 * @param items - Items of the list.
 * @param from - Index of the item to move.
 * @param to - Index the item ends at.
 * @returns The items in their new order.
 * @throws {@link RangeError} If either index is not one of an item.
 */
export function moveListItem(items: readonly JsonValue[], from: number, to: number): readonly JsonValue[] {
  const isIndex = (index: number): boolean => Number.isInteger(index) && index >= 0 && index < items.length;
  if (!isIndex(from) || !isIndex(to)) {
    throw new RangeError(`Cannot move item ${from} to ${to} of a list of ${items.length}`);
  }
  const moved: JsonValue[] = [...items];
  const [item] = moved.splice(from, 1);
  if (item !== undefined) {
    moved.splice(to, 0, item);
  }
  return moved;
}

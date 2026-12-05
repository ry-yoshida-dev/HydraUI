import type { ScreenBox } from "./ScreenBox.js";

/**
 * Whether two boxes are the same, such as two places of a pane, so that it need not be drawn again.
 *
 * @param first - One place.
 * @param second - The other place.
 * @returns True when every edge and size agrees.
 */
export function isSameBounds(first: ScreenBox, second: ScreenBox): boolean {
  return first.left === second.left && first.top === second.top && first.width === second.width && first.height === second.height;
}

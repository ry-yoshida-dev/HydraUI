import type { BesideBounds } from "./BesideBounds.js";

/**
 * Whether two places of a pane are the same, so that it need not be drawn again.
 *
 * @param first - One place.
 * @param second - The other place.
 * @returns True when every edge and size agrees.
 */
export function isSameBounds(first: BesideBounds, second: BesideBounds): boolean {
  return first.left === second.left && first.top === second.top && first.width === second.width && first.height === second.height;
}

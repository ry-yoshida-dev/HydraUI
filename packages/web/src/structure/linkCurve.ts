import type { NodeBox } from "./NodeBox.js";

/**
 * SVG path of a link from one box to another: between the facing sides of boxes side by side, and as an arc out to
 * the left of boxes stacked in one column, so that it does not run through the boxes between them.
 *
 * @param from - Box the link starts at.
 * @param to - Box the link points to.
 * @returns The path data.
 */
export function linkCurve(from: NodeBox, to: NodeBox): string {
  const fromY: number = from.y + from.height / 2;
  const toY: number = to.y + to.height / 2;
  if (to.x >= from.x + from.width || to.x + to.width <= from.x) {
    const isRightward: boolean = to.x >= from.x + from.width;
    const startX: number = isRightward ? from.x + from.width : from.x;
    const endX: number = isRightward ? to.x : to.x + to.width;
    const middleX: number = (startX + endX) / 2;
    return `M ${startX} ${fromY} C ${middleX} ${fromY} ${middleX} ${toY} ${endX} ${toY}`;
  }
  // Farther boxes bulge out farther, so that links stacked in one column stay apart.
  const bulge: number = Math.min(48, 16 + Math.abs(toY - fromY) * 0.1);
  const controlX: number = Math.min(from.x, to.x) - bulge;
  return `M ${from.x} ${fromY} C ${controlX} ${fromY} ${controlX} ${toY} ${to.x} ${toY}`;
}

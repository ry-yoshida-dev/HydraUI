import type { NodeBox } from "./NodeBox.js";

/** Largest difference, in map pixels, still counted as the same position or size. */
const TOLERANCE = 0.5;

/**
 * Whether two measurements of the boxes on a map place every config alike, ignoring sub-pixel differences.
 *
 * @param first - Boxes by config path.
 * @param second - Boxes by config path.
 * @returns Whether both hold the same paths with boxes in the same place.
 */
export function isSameLayout(first: ReadonlyMap<string, NodeBox>, second: ReadonlyMap<string, NodeBox>): boolean {
  if (first.size !== second.size) {
    return false;
  }
  for (const [path, box] of second) {
    const other: NodeBox | undefined = first.get(path);
    if (
      other === undefined ||
      Math.abs(other.x - box.x) > TOLERANCE ||
      Math.abs(other.y - box.y) > TOLERANCE ||
      Math.abs(other.width - box.width) > TOLERANCE ||
      Math.abs(other.height - box.height) > TOLERANCE
    ) {
      return false;
    }
  }
  return true;
}

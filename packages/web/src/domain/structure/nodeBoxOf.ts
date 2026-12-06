import type { ScreenBox } from "@/domain/placement/ScreenBox.js";
import type { NodeBox } from "./NodeBox.js";

/**
 * Box of an element inside a zoomed container, relative to the container and at the container's own size.
 *
 * @param element - The element's box on the screen.
 * @param container - The container's box on the screen.
 * @param scale - Zoom factor of the container, from `scaleOf`.
 * @returns The box in unzoomed map pixels.
 */
export function nodeBoxOf(element: ScreenBox, container: ScreenBox, scale: number): NodeBox {
  if (!(scale > 0)) {
    throw new RangeError(`Zoom factor must be positive: ${scale}`);
  }
  return {
    x: (element.left - container.left) / scale,
    y: (element.top - container.top) / scale,
    width: element.width / scale,
    height: element.height / scale,
  };
}

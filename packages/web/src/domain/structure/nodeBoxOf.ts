import type { ScreenBox } from "@/domain/placement/ScreenBox.js";
import type { NodeBox } from "./NodeBox.js";

/**
 * Zoom factor of a container drawn with a transform, told by how wide it is drawn against its own layout width.
 *
 * @param drawnWidth - Width of the container on the screen.
 * @param layoutWidth - Width of the container before the transform, such as its `offsetWidth`.
 * @returns The factor; 1 for a container with no width.
 */
export function scaleOf(drawnWidth: number, layoutWidth: number): number {
  return layoutWidth > 0 && drawnWidth > 0 ? drawnWidth / layoutWidth : 1;
}

/**
 * Box of an element inside a zoomed container, relative to the container and at the container's own size.
 *
 * @param element - The element's box on the screen.
 * @param container - The container's box on the screen.
 * @param scale - Zoom factor of the container, from {@link scaleOf}.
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

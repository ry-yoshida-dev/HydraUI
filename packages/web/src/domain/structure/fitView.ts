import type { MapView } from "./MapView.js";
import { MIN_SCALE } from "./zoomView.js";

/**
 * View showing all of a map's content in a viewport, centered, and never zoomed above the content's own size.
 *
 * @param viewportWidth - Width of the viewport, in pixels.
 * @param viewportHeight - Height of the viewport, in pixels.
 * @param contentWidth - Width of the content at its own size; must be positive.
 * @param contentHeight - Height of the content at its own size; must be positive.
 * @returns The view.
 */
export function fitView(viewportWidth: number, viewportHeight: number, contentWidth: number, contentHeight: number): MapView {
  if (!(contentWidth > 0) || !(contentHeight > 0)) {
    throw new RangeError(`Content size must be positive: ${contentWidth} × ${contentHeight}`);
  }
  const scale: number = Math.max(MIN_SCALE, Math.min(1, viewportWidth / contentWidth, viewportHeight / contentHeight));
  return {
    scale,
    x: Math.max(0, (viewportWidth - contentWidth * scale) / 2),
    y: Math.max(0, (viewportHeight - contentHeight * scale) / 2),
  };
}

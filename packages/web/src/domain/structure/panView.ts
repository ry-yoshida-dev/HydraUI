import type { MapView } from "./MapView.js";

/**
 * Move a map's content by an offset, keeping its zoom.
 *
 * @param view - Current view.
 * @param dx - Horizontal movement in viewport pixels; positive moves the content right.
 * @param dy - Vertical movement in viewport pixels; positive moves the content down.
 * @returns The moved view.
 */
export function panView(view: MapView, dx: number, dy: number): MapView {
  return { scale: view.scale, x: view.x + dx, y: view.y + dy };
}

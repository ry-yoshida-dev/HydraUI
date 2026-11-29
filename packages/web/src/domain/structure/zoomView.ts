import type { MapView } from "./MapView.js";

/** Smallest zoom factor of a map. */
export const MIN_SCALE = 0.3;
/** Largest zoom factor of a map. */
export const MAX_SCALE = 2.5;

/**
 * Zoom a map by a factor, keeping the point under the given viewport position where it is.
 *
 * @param view - Current view.
 * @param factor - Zoom factor; above 1 zooms in. The result stays between {@link MIN_SCALE} and {@link MAX_SCALE}.
 * @param pointX - Horizontal position kept in place, in viewport pixels.
 * @param pointY - Vertical position kept in place, in viewport pixels.
 * @returns The zoomed view.
 */
export function zoomView(view: MapView, factor: number, pointX: number, pointY: number): MapView {
  if (!(factor > 0)) {
    throw new RangeError(`Zoom factor must be positive: ${factor}`);
  }
  const scale: number = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor));
  const ratio: number = scale / view.scale;
  return { scale, x: pointX - (pointX - view.x) * ratio, y: pointY - (pointY - view.y) * ratio };
}

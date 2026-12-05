import type { WheelDeltaUnit } from "./WheelDeltaUnit.js";

/** Pixels a line of wheel scrolling counts for. */
const LINE_HEIGHT = 16;
/** Zoom per pixel scrolled; a pinch arrives as a wheel with small deltas, so it zooms faster per pixel. */
const WHEEL_SPEED = 0.002;
const PINCH_SPEED = 0.01;

/**
 * Zoom factor of one wheel or pinch movement over a map: scrolling down zooms out, up zooms in.
 *
 * @param deltaY - Vertical delta of the wheel event.
 * @param unit - What the delta counts.
 * @param isPinch - Whether the movement is a pinch, which browsers send as a wheel with the Control key.
 * @param pageHeight - Pixels a page counts for, such as the viewport's height.
 * @returns The factor, above 1 to zoom in.
 */
export function wheelZoomFactor(deltaY: number, unit: WheelDeltaUnit, isPinch: boolean, pageHeight: number): number {
  return Math.exp(-pixelsOf(deltaY, unit, pageHeight) * (isPinch ? PINCH_SPEED : WHEEL_SPEED));
}

function pixelsOf(delta: number, unit: WheelDeltaUnit, pageHeight: number): number {
  switch (unit) {
    case "pixel":
      return delta;
    case "line":
      return delta * LINE_HEIGHT;
    case "page":
      return delta * pageHeight;
    default: {
      const unreachable: never = unit;
      throw new TypeError(`Unknown wheel unit: ${String(unreachable)}`);
    }
  }
}

import type { PopupAlignment } from "./PopupAlignment.js";
import type { ScreenBox } from "./ScreenBox.js";
import type { ScreenPoint } from "./ScreenPoint.js";

/** Smallest room kept between a popup and the edges of the viewport. */
const EDGE_MARGIN = 8;

/**
 * Where a popup goes next to the element it belongs to: below it, lined up as asked and kept inside the viewport, or
 * above it where the space below is too short.
 *
 * @param anchor - The element's box.
 * @param popup - The popup's size; only `width` and `height` are read.
 * @param viewportWidth - Width of the viewport.
 * @param viewportHeight - Height of the viewport.
 * @param alignment - How the popup lines up with the element horizontally.
 * @param gap - Room between the element and the popup.
 * @returns The popup's top-left corner.
 */
export function placeNextTo(
  anchor: ScreenBox,
  popup: Pick<ScreenBox, "width" | "height">,
  viewportWidth: number,
  viewportHeight: number,
  alignment: PopupAlignment,
  gap: number,
): ScreenPoint {
  const wanted: number = wantedLeft(anchor, popup.width, alignment);
  const below: number = anchor.top + anchor.height + gap;
  return {
    left: Math.max(EDGE_MARGIN, Math.min(wanted, viewportWidth - popup.width - EDGE_MARGIN)),
    top: below + popup.height <= viewportHeight - EDGE_MARGIN ? below : Math.max(EDGE_MARGIN, anchor.top - gap - popup.height),
  };
}

function wantedLeft(anchor: ScreenBox, width: number, alignment: PopupAlignment): number {
  switch (alignment) {
    case "start":
      return anchor.left;
    case "end":
      return anchor.left + anchor.width - width;
    case "center":
      return anchor.left + anchor.width / 2 - width / 2;
    default: {
      const unreachable: never = alignment;
      throw new TypeError(`Unknown alignment: ${String(unreachable)}`);
    }
  }
}

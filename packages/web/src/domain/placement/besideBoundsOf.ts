import { checkPaneWidths } from "./checkPaneWidths.js";
import type { ScreenBox } from "./ScreenBox.js";

/**
 * Place of a pane beside an element, as tall as it: on the side of the element with more room in the viewport, as wide
 * as asked where there is room, narrower where there is not, and over the element itself where even the narrowest pane
 * would not fit beside it.
 *
 * @param anchor - The element's box.
 * @param viewportWidth - Width of the viewport.
 * @param width - Width asked for.
 * @param minimumWidth - Narrowest pane worth showing beside the element.
 * @returns The pane's place.
 * @throws {@link RangeError} If the narrowest width is negative or wider than the width asked for.
 */
export function besideBoundsOf(anchor: ScreenBox, viewportWidth: number, width: number, minimumWidth: number): ScreenBox {
  checkPaneWidths(width, minimumWidth);
  const roomRight: number = viewportWidth - (anchor.left + anchor.width);
  const isLeft: boolean = anchor.left >= roomRight;
  const room: number = Math.min(width, isLeft ? anchor.left : roomRight);
  if (room < minimumWidth) {
    return { left: anchor.left, top: anchor.top, width: anchor.width, height: anchor.height };
  }
  return { left: isLeft ? anchor.left - room : anchor.left + anchor.width, top: anchor.top, width: room, height: anchor.height };
}

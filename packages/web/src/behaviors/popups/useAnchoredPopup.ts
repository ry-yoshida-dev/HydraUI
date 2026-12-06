import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

import { placeNextTo } from "@/domain/placement/placeNextTo.js";
import type { PopupAlignment } from "@/domain/placement/PopupAlignment.js";
import type { ScreenPoint } from "@/domain/placement/ScreenPoint.js";
import { useLatest } from "@/behaviors/useLatest.js";

const ANCHOR_GAP = 4;

/**
 * Keeps a popup below the element opening it, lined up as asked and inside the viewport, or above it where the space
 * below is too short; focuses its first menu item that is not disabled when it opens, or else the popup itself. A click
 * elsewhere, scrolling or resizing closes it.
 *
 * @param isOpen - Whether the popup is shown.
 * @param onClose - Called to close it.
 * @param anchor - Element opening the popup.
 * @param popup - The popup, positioned `fixed`.
 * @param alignment - How the popup lines up with the element; right edges together unless given.
 * @returns Where to place the popup.
 */
export function useAnchoredPopup(
  isOpen: boolean,
  onClose: () => void,
  anchor: RefObject<HTMLElement | null>,
  popup: RefObject<HTMLElement | null>,
  alignment: PopupAlignment = "end",
): ScreenPoint {
  const [position, setPosition] = useState<ScreenPoint>({ left: 0, top: 0 });
  const close = useLatest(onClose);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const closeOutside = (event: Event): void => {
      if (
        event.target instanceof Node &&
        (popup.current?.contains(event.target) === true || anchor.current?.contains(event.target) === true)
      ) {
        return;
      }
      close.current();
    };
    const closeNow = (): void => close.current();
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("scroll", closeOutside, true);
    window.addEventListener("resize", closeNow);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("scroll", closeOutside, true);
      window.removeEventListener("resize", closeNow);
    };
  }, [isOpen, anchor, popup, close]);

  useLayoutEffect(() => {
    if (!isOpen || anchor.current === null || popup.current === null) {
      return;
    }
    // The popup can only be placed after it is laid out, so it is measured here and placed before the browser paints.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPosition(
      placeNextTo(
        anchor.current.getBoundingClientRect(),
        popup.current.getBoundingClientRect(),
        window.innerWidth,
        window.innerHeight,
        alignment,
        ANCHOR_GAP,
      ),
    );
    (popup.current.querySelector<HTMLElement>('[role=menuitem]:not([aria-disabled="true"])') ?? popup.current).focus();
  }, [isOpen, anchor, popup, alignment]);

  return position;
}

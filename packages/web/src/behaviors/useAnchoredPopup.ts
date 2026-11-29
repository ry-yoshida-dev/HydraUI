import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

const EDGE_MARGIN = 8;
const ANCHOR_GAP = 4;

/**
 * Keeps a popup below the element opening it, right edges aligned and inside the viewport, or above it where the space
 * below is too short; focuses its first menu item when it opens. A click elsewhere, scrolling or resizing closes it.
 *
 * @param isOpen - Whether the popup is shown.
 * @param onClose - Called to close it.
 * @param anchor - Element opening the popup.
 * @param popup - The popup, positioned `fixed`.
 * @returns Where to place the popup.
 */
export function useAnchoredPopup(
  isOpen: boolean,
  onClose: () => void,
  anchor: RefObject<HTMLElement | null>,
  popup: RefObject<HTMLElement | null>,
): { readonly left: number; readonly top: number } {
  const [position, setPosition] = useState<{ readonly left: number; readonly top: number }>({ left: 0, top: 0 });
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
    const anchorBounds: DOMRect = anchor.current.getBoundingClientRect();
    const bounds: DOMRect = popup.current.getBoundingClientRect();
    const below: number = anchorBounds.bottom + ANCHOR_GAP;
    setPosition({
      left: Math.max(EDGE_MARGIN, Math.min(anchorBounds.right - bounds.width, window.innerWidth - bounds.width - EDGE_MARGIN)),
      top:
        below + bounds.height <= window.innerHeight - EDGE_MARGIN
          ? below
          : Math.max(EDGE_MARGIN, anchorBounds.top - ANCHOR_GAP - bounds.height),
    });
    popup.current.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [isOpen, anchor, popup]);

  return position;
}

function useLatest<T>(value: T): RefObject<T> {
  const latest = useRef<T>(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  return latest;
}

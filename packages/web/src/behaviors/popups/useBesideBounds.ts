import { useLayoutEffect, useState, type RefObject } from "react";

import { besideBoundsOf } from "@/domain/placement/besideBoundsOf.js";
import { checkPaneWidths } from "@/domain/placement/checkPaneWidths.js";
import { isSameBounds } from "@/domain/placement/isSameBounds.js";
import type { ScreenBox } from "@/domain/placement/ScreenBox.js";

/** Longest time, in milliseconds, a move of the element not reported by any event goes unnoticed. */
const MOVE_CHECK_INTERVAL: number = 200;

/**
 * Keeps a pane beside an element as {@link besideBoundsOf} places it. The element is measured again at once when it is
 * resized or anything scrolls or the window resizes. A layout above it can also move it without resizing it, which no
 * event reports, so while the pane is shown the element is also measured a few times a second rather than every frame;
 * the pane re-renders only when its place changes.
 *
 * @param anchor - Element the pane sits beside.
 * @param width - Width asked for, in pixels.
 * @param minimumWidth - Narrowest pane worth showing beside the element.
 * @returns Where to place the pane, or undefined before the element is laid out.
 * @throws {@link RangeError} If the narrowest width is negative or wider than the width asked for.
 */
export function useBesideBounds(anchor: RefObject<HTMLElement | null>, width: number, minimumWidth: number): ScreenBox | undefined {
  checkPaneWidths(width, minimumWidth);
  const [bounds, setBounds] = useState<ScreenBox | undefined>(undefined);
  useLayoutEffect(() => {
    const element: HTMLElement | null = anchor.current;
    if (element === null) {
      // Without the element there is nothing to sit beside; the pane is placed nowhere until one is laid out again.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBounds(undefined);
      return undefined;
    }
    const measure = (): void => {
      const next: ScreenBox = besideBoundsOf(element.getBoundingClientRect(), document.documentElement.clientWidth, width, minimumWidth);
      setBounds((previous: ScreenBox | undefined) => (previous !== undefined && isSameBounds(previous, next) ? previous : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    document.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    const interval: number = window.setInterval(measure, MOVE_CHECK_INTERVAL);
    return () => {
      observer.disconnect();
      document.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
      window.clearInterval(interval);
    };
  }, [anchor, width, minimumWidth]);
  return bounds;
}

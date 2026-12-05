import { useLayoutEffect, useState, type RefObject } from "react";

import type { BesideBounds } from "@/domain/placement/BesideBounds.js";
import { besideBoundsOf } from "@/domain/placement/besideBoundsOf.js";
import { isSameBounds } from "@/domain/placement/isSameBounds.js";

/**
 * Keeps a pane beside an element as {@link besideBoundsOf} places it, following the element whenever it moves or
 * resizes, for whatever reason, such as the page scrolling or a layout above it changing. The element is measured once
 * a frame while the pane is shown, and the pane re-renders only when its place changes.
 *
 * @param anchor - Element the pane sits beside.
 * @param width - Width asked for, in pixels.
 * @param minimumWidth - Narrowest pane worth showing beside the element.
 * @returns Where to place the pane, or undefined before the element is laid out.
 */
export function useBesideBounds(anchor: RefObject<HTMLElement | null>, width: number, minimumWidth: number): BesideBounds | undefined {
  const [bounds, setBounds] = useState<BesideBounds | undefined>(undefined);
  useLayoutEffect(() => {
    const element: HTMLElement | null = anchor.current;
    if (element === null) {
      setBounds(undefined);
      return undefined;
    }
    let frame: number = 0;
    const measure = (): void => {
      const next: BesideBounds = besideBoundsOf(element.getBoundingClientRect(), document.documentElement.clientWidth, width, minimumWidth);
      setBounds((previous: BesideBounds | undefined) => (previous !== undefined && isSameBounds(previous, next) ? previous : next));
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [anchor, width, minimumWidth]);
  return bounds;
}

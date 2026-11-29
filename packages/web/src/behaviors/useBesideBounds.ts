import { useLayoutEffect, useState, type RefObject } from "react";

import type { BesideBounds } from "./BesideBounds.js";

/**
 * Keeps a pane beside an element, as tall as it, while it is shown: on the side of the element with more room in the
 * viewport, as wide as asked where there is room, narrower where there is not, and over the element itself where even
 * the narrowest pane would not fit beside it. It follows the element as it moves or resizes.
 *
 * @param isShown - Whether the pane is shown.
 * @param anchor - Element the pane sits beside.
 * @param width - Width asked for, in pixels.
 * @param minimumWidth - Narrowest pane worth showing beside the element.
 * @returns Where to place the pane, or undefined while it is hidden or before the element is laid out.
 */
export function useBesideBounds(
  isShown: boolean,
  anchor: RefObject<HTMLElement | null>,
  width: number,
  minimumWidth: number,
): BesideBounds | undefined {
  const [bounds, setBounds] = useState<BesideBounds | undefined>(undefined);
  useLayoutEffect(() => {
    const element: HTMLElement | null = anchor.current;
    if (!isShown || element === null) {
      setBounds(undefined);
      return undefined;
    }
    const measure = (): void => {
      const rect: DOMRect = element.getBoundingClientRect();
      const roomRight: number = document.documentElement.clientWidth - rect.right;
      const isLeft: boolean = rect.left >= roomRight;
      const room: number = Math.min(width, isLeft ? rect.left : roomRight);
      if (room < minimumWidth) {
        setBounds({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
      } else {
        setBounds({ left: isLeft ? rect.left - room : rect.right, top: rect.top, width: room, height: rect.height });
      }
    };
    measure();
    const observer: ResizeObserver = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    document.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("scroll", measure, true);
    };
  }, [isShown, anchor, width, minimumWidth]);
  return bounds;
}

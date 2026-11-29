import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from "react";

import type { TooltipLayerProps } from "./TooltipLayerProps.js";

interface Tooltip {
  readonly text: string;
  readonly anchor: DOMRect;
}

const HOVER_DELAY_MILLISECONDS = 350;
const EDGE_MARGIN = 8;
const ANCHOR_GAP = 6;

/**
 * Shows the `data-tooltip` text of the element under the pointer or keyboard focus, kept inside the viewport.
 *
 * @returns The tooltip, or nothing.
 */
export function TooltipLayer({ scope }: TooltipLayerProps): ReactElement | null {
  const [tooltip, setTooltip] = useState<Tooltip | undefined>(undefined);
  const [position, setPosition] = useState<{ readonly left: number; readonly top: number }>({ left: 0, top: 0 });
  const bubble = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root: HTMLElement | null = scope.current;
    if (root === null) {
      return undefined;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (target: EventTarget | null, delay: number): void => {
      clearTimeout(timer);
      const owner: Element | null = target instanceof Element ? target.closest("[data-tooltip]") : null;
      const text: string | undefined = owner?.getAttribute("data-tooltip") ?? undefined;
      if (owner === null || text === undefined || text === "") {
        setTooltip(undefined);
        return;
      }
      timer = setTimeout(() => setTooltip({ text, anchor: owner.getBoundingClientRect() }), delay);
    };
    const hide = (): void => {
      clearTimeout(timer);
      setTooltip(undefined);
    };
    const onPointerOver = (event: PointerEvent): void => show(event.target, HOVER_DELAY_MILLISECONDS);
    const onFocusIn = (event: FocusEvent): void => {
      if (event.target instanceof Element && event.target.matches(":focus-visible")) {
        show(event.target, 0);
      }
    };
    root.addEventListener("pointerover", onPointerOver);
    root.addEventListener("pointerleave", hide);
    root.addEventListener("pointerdown", hide);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", hide);
    root.addEventListener("scroll", hide, true);
    return () => {
      clearTimeout(timer);
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("pointerleave", hide);
      root.removeEventListener("pointerdown", hide);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", hide);
      root.removeEventListener("scroll", hide, true);
    };
  }, [scope]);

  useLayoutEffect(() => {
    if (tooltip === undefined || bubble.current === null) {
      return;
    }
    const bounds: DOMRect = bubble.current.getBoundingClientRect();
    const centered: number = tooltip.anchor.left + tooltip.anchor.width / 2 - bounds.width / 2;
    const below: number = tooltip.anchor.bottom + ANCHOR_GAP;
    const isBelowFitting: boolean = below + bounds.height <= window.innerHeight - EDGE_MARGIN;
    setPosition({
      left: Math.max(EDGE_MARGIN, Math.min(centered, window.innerWidth - bounds.width - EDGE_MARGIN)),
      top: isBelowFitting ? below : Math.max(EDGE_MARGIN, tooltip.anchor.top - ANCHOR_GAP - bounds.height),
    });
  }, [tooltip]);

  if (tooltip === undefined) {
    return null;
  }
  return (
    <div ref={bubble} className="hui-tooltip" role="tooltip" style={position}>
      {tooltip.text}
    </div>
  );
}

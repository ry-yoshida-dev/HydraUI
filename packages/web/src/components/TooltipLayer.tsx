import { useEffect, useLayoutEffect, useRef, useState, type ReactElement } from "react";

import { placeNextTo } from "@/domain/placement/placeNextTo.js";
import type { ScreenPoint } from "@/domain/placement/ScreenPoint.js";
import type { TooltipLayerProps } from "./TooltipLayerProps.js";

interface Tooltip {
  readonly text: string;
  readonly anchor: DOMRect;
}

const HOVER_DELAY_MILLISECONDS = 350;
const ANCHOR_GAP = 6;

/**
 * Shows the `data-tooltip` text of the element under the pointer or keyboard focus, kept inside the viewport. Escape
 * hides it without moving the focus; it comes back when the pointer or the focus moves to another element.
 *
 * @returns The tooltip, or nothing.
 */
export function TooltipLayer({ scope }: TooltipLayerProps): ReactElement | null {
  const [tooltip, setTooltip] = useState<Tooltip | undefined>(undefined);
  const [position, setPosition] = useState<ScreenPoint>({ left: 0, top: 0 });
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
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        hide();
      }
    };
    root.addEventListener("pointerover", onPointerOver);
    root.addEventListener("keydown", onKeyDown);
    root.addEventListener("pointerleave", hide);
    root.addEventListener("pointerdown", hide);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", hide);
    root.addEventListener("scroll", hide, true);
    return () => {
      clearTimeout(timer);
      root.removeEventListener("pointerover", onPointerOver);
      root.removeEventListener("keydown", onKeyDown);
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
    setPosition(
      placeNextTo(tooltip.anchor, bubble.current.getBoundingClientRect(), window.innerWidth, window.innerHeight, "center", ANCHOR_GAP),
    );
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

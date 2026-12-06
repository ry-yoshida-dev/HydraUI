import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";

import { fitView } from "@/domain/structure/fitView.js";
import type { MapView } from "@/domain/structure/MapView.js";
import { panView } from "@/domain/structure/panView.js";
import type { WheelDeltaUnit } from "@/domain/structure/WheelDeltaUnit.js";
import { wheelZoomFactor } from "@/domain/structure/wheelZoomFactor.js";
import { zoomView } from "@/domain/structure/zoomView.js";
import type { ZoomPan } from "./ZoomPan.js";

/** Pointer travel, in pixels, before a press becomes a drag instead of a click. */
const DRAG_THRESHOLD = 4;
/** Movement of one press of Shift and an arrow key, in pixels. */
const KEY_STEP = 40;
const KEY_ZOOM = 1.25;

interface Drag {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly origin: MapView;
  isMoving: boolean;
}

/**
 * Zooming and panning of content inside a viewport, as on a map: scrolling or pinching zooms around the pointer, and
 * dragging moves the content. A click that ends a drag does not reach the content. With the focus inside the viewport,
 * Shift and the arrow keys move the content, + and − zoom and 0 fits it; the arrow keys alone are left to the content.
 * The viewport itself never scrolls: where the browser scrolls it, such as to show an element taking the focus, the
 * scroll becomes a move of the content.
 *
 * @param viewport - Element the content is drawn in.
 * @param content - The content, measured to fit it.
 * @returns The view, its handlers and commands.
 */
export function useZoomPan(viewport: RefObject<HTMLElement | null>, content: RefObject<HTMLElement | null>): ZoomPan {
  const [view, setView] = useState<MapView>({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const drag = useRef<Drag | undefined>(undefined);
  const isClickSuppressed = useRef<boolean>(false);

  const zoomAt = useCallback((factor: number, pointX: number, pointY: number) => {
    setView((current: MapView) => zoomView(current, factor, pointX, pointY));
  }, []);

  useEffect(() => {
    const element: HTMLElement | null = viewport.current;
    if (element === null) {
      return undefined;
    }
    // React registers wheel listeners as passive, so the page would scroll too; this one may cancel it.
    const onWheel = (event: WheelEvent): void => {
      event.preventDefault();
      const bounds: DOMRect = element.getBoundingClientRect();
      zoomAt(
        wheelZoomFactor(event.deltaY, unitOf(event.deltaMode), event.ctrlKey, element.clientHeight),
        event.clientX - bounds.left,
        event.clientY - bounds.top,
      );
    };
    const onScroll = (): void => {
      const { scrollLeft, scrollTop } = element;
      if (scrollLeft === 0 && scrollTop === 0) {
        return;
      }
      element.scrollLeft = 0;
      element.scrollTop = 0;
      setView((current: MapView) => panView(current, -scrollLeft, -scrollTop));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("scroll", onScroll);
    return () => {
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("scroll", onScroll);
    };
  }, [viewport, zoomAt]);

  const zoomBy = useCallback(
    (factor: number) => {
      const element: HTMLElement | null = viewport.current;
      if (element !== null) {
        zoomAt(factor, element.clientWidth / 2, element.clientHeight / 2);
      }
    },
    [viewport, zoomAt],
  );

  const fit = useCallback(() => {
    const element: HTMLElement | null = viewport.current;
    const drawn: HTMLElement | null = content.current;
    if (element === null || drawn === null || drawn.offsetWidth <= 0 || drawn.offsetHeight <= 0) {
      return;
    }
    setView(fitView(element.clientWidth, element.clientHeight, drawn.offsetWidth, drawn.offsetHeight));
  }, [viewport, content]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) {
        return;
      }
      isClickSuppressed.current = false;
      drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, origin: view, isMoving: false };
    },
    [view],
  );

  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    const current: Drag | undefined = drag.current;
    if (current === undefined || current.pointerId !== event.pointerId) {
      return;
    }
    const dx: number = event.clientX - current.startX;
    const dy: number = event.clientY - current.startY;
    if (!current.isMoving) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) {
        return;
      }
      // Capture only once the press is a drag, so that a plain click still lands on the node under it.
      current.isMoving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }
    setView(panView(current.origin, dx, dy));
  }, []);

  const endDrag = useCallback((event: PointerEvent<HTMLElement>, isReleased: boolean) => {
    const current: Drag | undefined = drag.current;
    if (current === undefined || current.pointerId !== event.pointerId) {
      return;
    }
    // Only a press released after dragging is followed by a click to swallow; a cancelled one is followed by none.
    isClickSuppressed.current = isReleased && current.isMoving;
    drag.current = undefined;
    setIsDragging(false);
  }, []);
  const onPointerUp = useCallback((event: PointerEvent<HTMLElement>) => endDrag(event, true), [endDrag]);
  const onPointerCancel = useCallback((event: PointerEvent<HTMLElement>) => endDrag(event, false), [endDrag]);

  const onClickCapture = useCallback((event: MouseEvent<HTMLElement>) => {
    if (isClickSuppressed.current) {
      isClickSuppressed.current = false;
      event.stopPropagation();
      event.preventDefault();
    }
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const moves: Readonly<Record<string, readonly [number, number]>> = {
        ArrowLeft: [KEY_STEP, 0],
        ArrowRight: [-KEY_STEP, 0],
        ArrowUp: [0, KEY_STEP],
        ArrowDown: [0, -KEY_STEP],
      };
      const move: readonly [number, number] | undefined = event.shiftKey ? moves[event.key] : undefined;
      if (move !== undefined) {
        setView((current: MapView) => panView(current, move[0], move[1]));
      } else if (event.key === "+" || event.key === "=") {
        zoomBy(KEY_ZOOM);
      } else if (event.key === "-" || event.key === "−") {
        zoomBy(1 / KEY_ZOOM);
      } else if (event.key === "0") {
        fit();
      } else {
        return;
      }
      event.preventDefault();
    },
    [zoomBy, fit],
  );

  return {
    view,
    isDragging,
    zoomBy,
    fit,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClickCapture, onKeyDown },
  };
}

function unitOf(deltaMode: number): WheelDeltaUnit {
  switch (deltaMode) {
    case WheelEvent.DOM_DELTA_LINE:
      return "line";
    case WheelEvent.DOM_DELTA_PAGE:
      return "page";
    default:
      return "pixel";
  }
}

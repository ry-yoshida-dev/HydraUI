import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";

import { fitView } from "@/domain/structure/fitView.js";
import type { MapView } from "@/domain/structure/MapView.js";
import { zoomView } from "@/domain/structure/zoomView.js";
import type { ZoomPan } from "./ZoomPan.js";

/** Pointer travel, in pixels, before a press becomes a drag instead of a click. */
const DRAG_THRESHOLD = 4;
const LINE_HEIGHT = 16;

interface Drag {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly origin: MapView;
  isMoving: boolean;
}

/**
 * Zooming and panning of content inside a viewport, as on a map: scrolling or pinching zooms around the pointer, and
 * dragging moves the content. A click that ends a drag does not reach the content.
 *
 * @param viewport - Element the content is drawn in.
 * @returns The view, its handlers and commands.
 */
export function useZoomPan(viewport: RefObject<HTMLElement | null>): ZoomPan {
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
      const delta: number = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * LINE_HEIGHT : event.deltaY;
      // A pinch arrives as a wheel with ctrlKey and small deltas, so it zooms faster per pixel.
      const speed: number = event.ctrlKey ? 0.01 : 0.002;
      zoomAt(Math.exp(-delta * speed), event.clientX - bounds.left, event.clientY - bounds.top);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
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

  const fit = useCallback(
    (width: number, height: number) => {
      const element: HTMLElement | null = viewport.current;
      if (element === null || width <= 0 || height <= 0) {
        return;
      }
      setView(fitView(element.clientWidth, element.clientHeight, width, height));
    },
    [viewport],
  );

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) {
        return;
      }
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
    setView({ scale: current.origin.scale, x: current.origin.x + dx, y: current.origin.y + dy });
  }, []);

  const endDrag = useCallback((event: PointerEvent<HTMLElement>) => {
    const current: Drag | undefined = drag.current;
    if (current === undefined || current.pointerId !== event.pointerId) {
      return;
    }
    isClickSuppressed.current = current.isMoving;
    drag.current = undefined;
    setIsDragging(false);
  }, []);

  const onClickCapture = useCallback((event: MouseEvent<HTMLElement>) => {
    if (isClickSuppressed.current) {
      isClickSuppressed.current = false;
      event.stopPropagation();
      event.preventDefault();
    }
  }, []);

  return {
    view,
    isDragging,
    zoomBy,
    fit,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onClickCapture },
  };
}

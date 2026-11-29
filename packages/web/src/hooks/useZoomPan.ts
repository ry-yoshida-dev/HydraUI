import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type RefObject } from "react";

import type { MapView } from "./MapView.js";
import type { ZoomPan } from "./ZoomPan.js";

const MIN_SCALE = 0.3;
const MAX_SCALE = 2.5;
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
    setView((current: MapView) => {
      const scale: number = Math.min(MAX_SCALE, Math.max(MIN_SCALE, current.scale * factor));
      const ratio: number = scale / current.scale;
      return { scale, x: pointX - (pointX - current.x) * ratio, y: pointY - (pointY - current.y) * ratio };
    });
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
      const scale: number = Math.max(MIN_SCALE, Math.min(1, element.clientWidth / width, element.clientHeight / height));
      setView({
        scale,
        x: Math.max(0, (element.clientWidth - width * scale) / 2),
        y: Math.max(0, (element.clientHeight - height * scale) / 2),
      });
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

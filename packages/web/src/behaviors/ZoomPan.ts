import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

import type { MapView } from "@/domain/structure/MapView.js";

/**
 * Result of {@link useZoomPan}.
 */
export interface ZoomPan {
  readonly view: MapView;
  /** Whether the content is being dragged. */
  readonly isDragging: boolean;
  /** Zoom by a factor around the middle of the viewport. */
  readonly zoomBy: (factor: number) => void;
  /** Zoom and move so that the whole content fits the viewport, never above its own size. */
  readonly fit: () => void;
  /** Handlers to spread onto the viewport element. */
  readonly handlers: {
    readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void;
    readonly onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
    readonly onClickCapture: (event: MouseEvent<HTMLElement>) => void;
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  };
}

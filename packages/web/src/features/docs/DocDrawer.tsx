import { createPortal } from "react-dom";
import { useEffect, useRef, type ReactElement } from "react";

import type { BesideBounds } from "@/domain/placement/BesideBounds.js";
import { useBesideBounds } from "@/behaviors/popups/useBesideBounds.js";
import { IconButton } from "@/components/IconButton.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { DocDrawerProps } from "./DocDrawerProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

const WIDTH = 440;
const MINIMUM_WIDTH = 260;

/**
 * Explanation opened beside the panel, on the side with more room, over the application's view, so it is read at a
 * larger size while the keys stay usable. Where the viewport leaves too little room beside the panel, it covers the
 * panel instead. It takes the focus and starts from the top for each topic; Escape or its close button closes it.
 *
 * @returns The drawer, rendered into the document body.
 */
export function DocDrawer({ anchor, topicKey, title, onClose, children }: DocDrawerProps): ReactElement | null {
  const labels: ExplorerLabels = useLabels();
  const bounds: BesideBounds | undefined = useBesideBounds(anchor, WIDTH, MINIMUM_WIDTH);
  const drawer = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const isPlaced: boolean = bounds !== undefined;
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    drawer.current?.focus();
  }, [topicKey, isPlaced]);
  if (bounds === undefined) {
    return null;
  }
  return createPortal(
    <aside
      ref={drawer}
      className="hui-part hui-doc-drawer"
      style={{ left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height }}
      aria-label={labels.docPane}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="hui-doc-pane-head">
        {title}
        <IconButton icon="close" label={labels.closeDoc} onClick={onClose} />
      </div>
      <div ref={scroller} className="hui-doc-scroll">
        {children}
      </div>
      <TooltipLayer scope={drawer} />
    </aside>,
    document.body,
  );
}

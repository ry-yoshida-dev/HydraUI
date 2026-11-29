import { createPortal } from "react-dom";
import { useEffect, useRef, type ReactElement } from "react";

import { IconButton } from "@/components/IconButton.js";
import type { BesideBounds } from "@/behaviors/BesideBounds.js";
import { useBesideBounds } from "@/behaviors/useBesideBounds.js";
import type { DocDrawerProps } from "./DocDrawerProps.js";

const WIDTH = 440;
const MINIMUM_WIDTH = 260;

/**
 * Explanation opened beside the panel, on the side with more room, over the application's view, so it is read at a
 * larger size while the keys stay usable. Where the viewport leaves too little room beside the panel, it covers the
 * panel instead. Escape or
 * its close button closes it.
 *
 * @returns The drawer, rendered into the document body.
 */
export function DocDrawer({ anchor, title, onClose, children, labels }: DocDrawerProps): ReactElement | null {
  const bounds: BesideBounds | undefined = useBesideBounds(true, anchor, WIDTH, MINIMUM_WIDTH);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [title]);
  if (bounds === undefined) {
    return null;
  }
  return createPortal(
    <aside
      className="hui-part hui-doc-drawer"
      style={{ left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height }}
      aria-label={labels.docPane}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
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
    </aside>,
    document.body,
  );
}

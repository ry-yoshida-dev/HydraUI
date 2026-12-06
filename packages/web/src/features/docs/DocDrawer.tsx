import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, type ReactElement } from "react";

import type { ScreenBox } from "@/domain/placement/ScreenBox.js";
import { useBesideBounds } from "@/behaviors/popups/useBesideBounds.js";
import { IconButton } from "@/components/IconButton.js";
import { TooltipLayer } from "@/components/TooltipLayer.js";
import type { DocDrawerProps } from "./DocDrawerProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";
import { themeTokenNames } from "@/theme/themeTokenNames.js";

const WIDTH = 440;
const MINIMUM_WIDTH = 260;

/**
 * Explanation opened beside the panel, on the side with more room, over the application's view, so it is read at a
 * larger size while the keys stay usable. Where the viewport leaves too little room beside the panel, it covers the
 * panel instead. It takes the focus and starts from the top for each topic; Escape or its close button closes it. It
 * takes the theme tokens in effect on the panel, so that the application's overrides of them reach it too.
 *
 * @returns The drawer, rendered into the document body.
 */
export function DocDrawer({ anchor, topicKey, title, onClose, children }: DocDrawerProps): ReactElement | null {
  const labels: ExplorerLabels = useLabels();
  const bounds: ScreenBox | undefined = useBesideBounds(anchor, WIDTH, MINIMUM_WIDTH);
  const drawer = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const isPlaced: boolean = bounds !== undefined;
  // Drawn into the document body, outside the panel, so the tokens the panel inherits from the page are copied over.
  useLayoutEffect(() => {
    const from: HTMLElement | null = anchor.current;
    const to: HTMLElement | null = drawer.current;
    if (from === null || to === null) {
      return;
    }
    const computed: CSSStyleDeclaration = getComputedStyle(from);
    for (const name of themeTokenNames) {
      to.style.setProperty(name, computed.getPropertyValue(name));
    }
  }, [anchor, isPlaced]);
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

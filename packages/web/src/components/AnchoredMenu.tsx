import { useId, useRef, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/popups/useAnchoredPopup.js";
import { useMenuKeys } from "@/behaviors/popups/useMenuKeys.js";
import type { AnchoredMenuProps } from "./AnchoredMenuProps.js";

/**
 * Menu shown by the button that opened it, below it and kept inside the viewport, taking the focus. The arrow keys move
 * between the items, Home and End to the first and last, and Escape, Tab, a click elsewhere or scrolling closes it.
 * Render it only while open.
 *
 * @returns The popup holding the menu.
 */
export function AnchoredMenu({
  id,
  opener,
  onClose,
  label,
  heading,
  footer,
  alignment,
  isWrapping,
  className,
  children,
}: AnchoredMenuProps): ReactElement {
  const headingId: string = useId();
  const popup = useRef<HTMLDivElement>(null);
  const position = useAnchoredPopup(true, onClose, opener, popup, alignment);
  const onKeyDown = useMenuKeys(popup, opener, onClose, isWrapping);
  return (
    <div
      ref={popup}
      className={className === undefined ? "hui-menu" : `hui-menu ${className}`}
      // Focusable itself, so the keys still work when every item is unavailable.
      tabIndex={-1}
      style={position}
      onKeyDown={onKeyDown}
    >
      {heading === undefined ? null : (
        <div id={headingId} className="hui-menu-heading">
          {heading}
        </div>
      )}
      <div
        id={id}
        className="hui-menu-items"
        role="menu"
        aria-label={heading === undefined ? label : undefined}
        aria-labelledby={heading === undefined ? undefined : headingId}
      >
        {children}
      </div>
      {footer}
    </div>
  );
}

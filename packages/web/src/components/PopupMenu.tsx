import { useCallback, useId, useRef, useState, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/popups/useAnchoredPopup.js";
import { useMenuKeys } from "@/behaviors/popups/useMenuKeys.js";
import type { MenuItem } from "./MenuItem.js";
import type { PopupMenuProps } from "./PopupMenuProps.js";

/**
 * Button opening a list of choices below it, kept inside the viewport. The arrow keys move between the choices, and
 * Escape, Tab, a click elsewhere or scrolling closes it. The choice in effect now and choices that cannot be made stay
 * in the list, marked, and do nothing.
 *
 * @returns The button and, while open, the menu.
 */
export function PopupMenu({
  trigger,
  label,
  items,
  onSelect,
  heading,
  buttonClassName = "hui-menu-button",
  alignment,
}: PopupMenuProps): ReactElement {
  const menuId: string = useId();
  const headingId: string = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const close = useCallback(() => setIsOpen(false), []);
  const position = useAnchoredPopup(isOpen, close, button, menu, alignment);

  const onMenuKeyDown = useMenuKeys(menu, button, close, true);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={buttonClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        data-tooltip={label}
        onClick={() => setIsOpen((wasOpen: boolean) => !wasOpen)}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          ref={menu}
          id={menuId}
          className="hui-menu"
          role="menu"
          // Focusable itself, so the keys still work when every item is unavailable.
          tabIndex={-1}
          aria-label={heading === undefined ? label : undefined}
          aria-labelledby={heading === undefined ? undefined : headingId}
          style={position}
          onKeyDown={onMenuKeyDown}
        >
          {heading === undefined ? null : (
            <div id={headingId} className="hui-menu-heading">
              {heading}
            </div>
          )}
          {items.map((item: MenuItem) => {
            const isInert: boolean = item.isCurrent === true || item.isDisabled === true;
            return (
              <button
                key={item.value}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className={item.detail === undefined ? "hui-menu-item" : "hui-menu-item hui-menu-item-detailed"}
                // aria-disabled rather than disabled, so the arrow keys still reach the item and its detail is read.
                aria-disabled={isInert ? true : undefined}
                aria-current={item.isCurrent === true ? true : undefined}
                onClick={() => {
                  if (!isInert) {
                    setIsOpen(false);
                    onSelect(item.value);
                  }
                }}
              >
                <span className="hui-menu-item-text">{item.text}</span>
                {item.detail === undefined ? null : <span className="hui-menu-item-detail">{item.detail}</span>}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

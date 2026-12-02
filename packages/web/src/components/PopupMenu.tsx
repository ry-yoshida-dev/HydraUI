import { useCallback, useId, useRef, useState, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/useAnchoredPopup.js";
import { useMenuKeys } from "@/behaviors/useMenuKeys.js";
import type { MenuItem } from "./MenuItem.js";
import type { PopupMenuProps } from "./PopupMenuProps.js";

/**
 * Button opening a list of choices below it, kept inside the viewport. The arrow keys move between the choices, and
 * Escape, Tab, a click elsewhere or scrolling closes it.
 *
 * @returns The button and, while open, the menu.
 */
export function PopupMenu({ trigger, label, items, onSelect }: PopupMenuProps): ReactElement {
  const menuId: string = useId();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const close = useCallback(() => setIsOpen(false), []);
  const position = useAnchoredPopup(isOpen, close, button, menu);

  const onMenuKeyDown = useMenuKeys(menu, button, close, true);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="hui-menu-button"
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
        <div ref={menu} id={menuId} className="hui-menu" role="menu" aria-label={label} style={position} onKeyDown={onMenuKeyDown}>
          {items.map((item: MenuItem) => (
            <button
              key={item.value}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="hui-menu-item"
              onClick={() => {
                setIsOpen(false);
                onSelect(item.value);
              }}
            >
              {item.text}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

import { useCallback, useId, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/useAnchoredPopup.js";
import type { MenuItem } from "./MenuItem.js";
import type { PopupMenuProps } from "./PopupMenuProps.js";

/**
 * Button opening a list of choices below it, kept inside the viewport. The arrow keys move between the choices, and
 * Escape, a click elsewhere or scrolling closes it.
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

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const entries: readonly HTMLElement[] = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const current: number = entries.findIndex((entry: HTMLElement) => entry === document.activeElement);
    const steps: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };
    const step: number | undefined = steps[event.key];
    if (step !== undefined && entries.length > 0) {
      event.preventDefault();
      entries[(current + step + entries.length) % entries.length]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      button.current?.focus();
    }
  };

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

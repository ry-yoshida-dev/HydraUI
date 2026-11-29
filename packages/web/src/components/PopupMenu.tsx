import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import type { MenuItem } from "./MenuItem.js";
import type { PopupMenuProps } from "./PopupMenuProps.js";

const EDGE_MARGIN = 8;
const ANCHOR_GAP = 4;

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
  const [position, setPosition] = useState<{ readonly left: number; readonly top: number }>({ left: 0, top: 0 });

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const close = (event: Event): void => {
      if (
        event.target instanceof Node &&
        (menu.current?.contains(event.target) === true || button.current?.contains(event.target) === true)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const closeNow = (): void => setIsOpen(false);
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("scroll", close, true);
    window.addEventListener("resize", closeNow);
    return () => {
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", closeNow);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen || button.current === null || menu.current === null) {
      return;
    }
    const anchor: DOMRect = button.current.getBoundingClientRect();
    const bounds: DOMRect = menu.current.getBoundingClientRect();
    const below: number = anchor.bottom + ANCHOR_GAP;
    setPosition({
      left: Math.max(EDGE_MARGIN, Math.min(anchor.right - bounds.width, window.innerWidth - bounds.width - EDGE_MARGIN)),
      top:
        below + bounds.height <= window.innerHeight - EDGE_MARGIN ? below : Math.max(EDGE_MARGIN, anchor.top - ANCHOR_GAP - bounds.height),
    });
    menu.current.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [isOpen]);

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

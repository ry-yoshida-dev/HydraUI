import { useCallback, type KeyboardEvent, type RefObject } from "react";

import { menuIndexOf } from "@/domain/menus/menuIndexOf.js";
import type { MenuMove } from "@/domain/menus/MenuMove.js";

const MOVES: ReadonlyMap<string, MenuMove> = new Map<string, MenuMove>([
  ["ArrowDown", "next"],
  ["ArrowUp", "previous"],
  ["Home", "first"],
  ["End", "last"],
]);

/**
 * Keyboard of a popup menu: the arrow keys move between its items, Home and End to the first and last, and Escape or
 * Tab closes it and gives the focus back to the button that opened it.
 *
 * @param menu - The menu, holding elements with `role=menuitem`.
 * @param opener - Button that opened the menu.
 * @param onClose - Called to close the menu.
 * @param isWrapping - Whether moving past the last item goes to the first and back; otherwise it stops at the ends.
 * @returns Key handler for the menu.
 */
export function useMenuKeys(
  menu: RefObject<HTMLElement | null>,
  opener: RefObject<HTMLElement | null>,
  onClose: () => void,
  isWrapping: boolean,
): (event: KeyboardEvent<HTMLElement>) => void {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape" || event.key === "Tab") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        opener.current?.focus();
        return;
      }
      const move: MenuMove | undefined = MOVES.get(event.key);
      if (move === undefined) {
        return;
      }
      const items: readonly HTMLElement[] = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
      const current: number = items.findIndex((item: HTMLElement) => item === document.activeElement);
      const next: number | undefined = menuIndexOf(move, current, items.length, isWrapping);
      if (next !== undefined) {
        event.preventDefault();
        items[next]?.focus();
      }
    },
    [menu, opener, onClose, isWrapping],
  );
}

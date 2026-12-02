import { useCallback, type KeyboardEvent, type RefObject } from "react";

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
      const items: readonly HTMLElement[] = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
      const current: number = items.findIndex((item: HTMLElement) => item === document.activeElement);
      const last: number = items.length - 1;
      let next: number | undefined;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const moved: number = current + (event.key === "ArrowDown" ? 1 : -1);
        next = isWrapping ? (moved + items.length) % items.length : Math.max(0, Math.min(last, moved));
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = last;
      } else if (event.key === "Escape" || event.key === "Tab") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        opener.current?.focus();
        return;
      }
      if (next !== undefined && items.length > 0) {
        event.preventDefault();
        items[next]?.focus();
      }
    },
    [menu, opener, onClose, isWrapping],
  );
}

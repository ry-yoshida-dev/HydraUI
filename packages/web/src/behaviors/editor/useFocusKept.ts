import { useEffect, useRef, type RefObject } from "react";

import { isSameLevel } from "@/domain/levels/isSameLevel.js";
import type { LevelAddress } from "@/domain/levels/LevelAddress.js";

/** A control of the rows that takes the focus from the keyboard. */
const CONTROL: string = ":is(button:not([tabindex='-1']), input, select, textarea)";

/**
 * Gives the focus a place in the editor when the control holding it goes away: on showing another level or file, the
 * first row, else the button adding a key; on closing the add form, that button. Reading the first file is not a move,
 * so the editor never takes the focus when it loads.
 *
 * @param address - The level shown.
 * @param isAdding - Whether the add form is open.
 * @param rows - Element holding the rows of the level, and nothing else of it.
 * @param addButton - The button opening the add form.
 */
export function useFocusKept(
  address: LevelAddress,
  isAdding: boolean,
  rows: RefObject<HTMLElement | null>,
  addButton: RefObject<HTMLButtonElement | null>,
): void {
  const shownLevel = useRef<LevelAddress>(address);
  const wasAdding = useRef<boolean>(isAdding);
  const hasShownFile = useRef<boolean>(address.filePath !== "");
  useEffect(() => {
    // Reading the first file is not a move: the focus stays wherever the page has it. A file read after another is.
    const hasMoved: boolean = hasShownFile.current && !isSameLevel(shownLevel.current, address);
    hasShownFile.current ||= address.filePath !== "";
    const hasClosedForm: boolean = wasAdding.current && !isAdding;
    shownLevel.current = address;
    wasAdding.current = isAdding;
    const isFocusLost: boolean = document.activeElement === null || document.activeElement === document.body;
    if (!isFocusLost) {
      return;
    }
    if (hasMoved) {
      (rows.current?.querySelector<HTMLElement>(CONTROL) ?? addButton.current)?.focus();
    } else if (hasClosedForm) {
      addButton.current?.focus();
    }
  }, [address, isAdding, rows, addButton]);
}

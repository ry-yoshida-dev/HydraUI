import { useEffect, useRef, type RefObject } from "react";

import { isSameLevel } from "@/domain/levels/isSameLevel.js";
import type { LevelAddress } from "@/domain/levels/LevelAddress.js";

/** The first control of the rows; the rows of values and of keys holding keys are in two lists one after the other. */
const FIRST_CONTROL: string = ".hui-entries :is(button:not([tabindex='-1']), input, select, textarea)";

/**
 * Gives the focus a place in the editor when the control holding it goes away: on showing another level or file, the
 * first row, else the button adding a key; on closing the add form, that button.
 *
 * @param address - The level shown.
 * @param isAdding - Whether the add form is open.
 * @param body - Element holding the rows.
 * @param addButton - The button opening the add form.
 */
export function useFocusKept(
  address: LevelAddress,
  isAdding: boolean,
  body: RefObject<HTMLElement | null>,
  addButton: RefObject<HTMLButtonElement | null>,
): void {
  const shownLevel = useRef<LevelAddress>(address);
  const wasAdding = useRef<boolean>(isAdding);
  useEffect(() => {
    const hasMoved: boolean = !isSameLevel(shownLevel.current, address);
    const hasClosedForm: boolean = wasAdding.current && !isAdding;
    shownLevel.current = address;
    wasAdding.current = isAdding;
    const isFocusLost: boolean = document.activeElement === null || document.activeElement === document.body;
    if (!isFocusLost) {
      return;
    }
    if (hasMoved) {
      (body.current?.querySelector<HTMLElement>(FIRST_CONTROL) ?? addButton.current)?.focus();
    } else if (hasClosedForm) {
      addButton.current?.focus();
    }
  }, [address, isAdding, body, addButton]);
}

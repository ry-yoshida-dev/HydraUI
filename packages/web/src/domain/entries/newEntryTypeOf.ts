import { fitsEntryType, inferEntryType } from "@hydra-ui/core";

import type { NewEntryType } from "./NewEntryType.js";
import type { NewKeyInput } from "./NewKeyInput.js";

/**
 * Whether the value typed for a new key can be kept as a type; only no value at all fits a key holding keys.
 *
 * @param valueText - The value typed.
 * @param type - The type.
 * @returns True where the value fits.
 */
export function fitsNewEntryType(valueText: string, type: NewEntryType): boolean {
  return type === "mapping" ? valueText.trim() === "" : fitsEntryType(valueText, type);
}

/**
 * Type a new key is added with: the one chosen while the value fits it, else the one the value reads as.
 *
 * @param input - What was typed and chosen.
 * @returns The type.
 */
export function newEntryTypeOf(input: NewKeyInput): NewEntryType {
  return input.chosenType !== undefined && fitsNewEntryType(input.valueText, input.chosenType)
    ? input.chosenType
    : inferEntryType(input.valueText);
}

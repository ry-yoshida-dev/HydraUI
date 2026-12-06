import { fitsEntryType } from "@hydra-ui/core";

import type { NewEntryType } from "./NewEntryType.js";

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

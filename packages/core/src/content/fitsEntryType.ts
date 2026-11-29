import { parseEntryValue } from "./parseEntryValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Whether text typed for a new value can be kept as a type. Null keeps only empty text, `null` or `~`, so that no
 * typed text is dropped.
 *
 * @param text - Typed text.
 * @param type - Type to keep it as.
 * @returns Whether the text reads as the type.
 */
export function fitsEntryType(text: string, type: WritableEntryType): boolean {
  if (type === "null") {
    const trimmed: string = text.trim();
    return trimmed === "" || trimmed === "~" || trimmed.toLowerCase() === "null";
  }
  return parseEntryValue(text, type).isValid;
}

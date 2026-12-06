import type { JsonValue } from "../json/JsonValue.js";
import { parseListItem } from "./parseEntryValue.js";
import type { EntryValueParseResult } from "./EntryValueParseResult.js";

/**
 * Text an item of a list is edited as, which {@link parseListItem} reads back as the same item: a string plain where it
 * reads back as itself, else in double quotes, and anything else as JSON.
 *
 * @param item - Item of the list.
 * @returns The text.
 */
export function formatListItem(item: JsonValue): string {
  if (typeof item !== "string") {
    return JSON.stringify(item);
  }
  const plain: EntryValueParseResult = parseListItem(item);
  // Blank items are left out when a list is read, and surrounding space is trimmed, so those must be quoted.
  const isPlain: boolean = item !== "" && item === item.trim() && !item.includes(",") && plain.isValid && plain.value === item;
  return isPlain ? item : JSON.stringify(item);
}

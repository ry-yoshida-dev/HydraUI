import { parseEntryValue, type EntryValueParseResult, type WritableEntryType } from "@hydra-ui/core";

import type { EntryTextReading } from "./EntryTextReading.js";
import { freeEntryTypeOf } from "./freeEntryTypeOf.js";

/**
 * Read the text left in the box of a key. A key holding no value, null or `???`, takes the type the text reads as, see
 * {@link freeEntryTypeOf}, and empty text leaves it as it is. A number emptied becomes null, while a string emptied
 * stays an empty string. Other text must be of the key's type.
 *
 * @param text - Text in the box.
 * @param type - Type the key's value is kept as.
 * @param hasNoValue - Whether the key holds null or `???`.
 * @returns What the text saves.
 */
export function readEntryText(text: string, type: WritableEntryType, hasNoValue: boolean): EntryTextReading {
  const isBlank: boolean = text.trim() === "";
  if (hasNoValue) {
    return isBlank ? { kind: "nothing" } : readAs(text, freeEntryTypeOf(text));
  }
  if (isBlank && (type === "integer" || type === "float")) {
    return { kind: "value", type: "null", value: null };
  }
  return readAs(text, type);
}

function readAs(text: string, type: WritableEntryType): EntryTextReading {
  const parsed: EntryValueParseResult = parseEntryValue(text, type);
  return parsed.isValid ? { kind: "value", type, value: parsed.value } : { kind: "invalid" };
}

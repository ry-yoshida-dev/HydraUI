import { formatEntryText, isMissingValue, type JsonValue, type WritableEntryType } from "@hydra-ui/core";

/**
 * Text the box of a key shows: nothing for null and `???`, which have no value to show, else the text the value is
 * edited as.
 *
 * @param value - Value of the key as written.
 * @param type - Type the value is kept as.
 * @returns The text.
 */
export function entryTextOf(value: JsonValue, type: WritableEntryType): string {
  return value === null || isMissingValue(value) ? "" : formatEntryText(value, type);
}

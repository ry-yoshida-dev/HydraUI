import type { JsonValue, WritableEntryType } from "@hydra-ui/core";

/**
 * Text a value is edited as: a string as it is, a whole float with one decimal so that it still reads as a float, and
 * anything else as JSON.
 *
 * @param value - Value of the key.
 * @param type - Type the value is kept as.
 * @returns The text.
 */
export function formatEntryText(value: JsonValue, type: WritableEntryType): string {
  if (type === "float" && typeof value === "number" && Number.isInteger(value)) {
    return value.toFixed(1);
  }
  return typeof value === "string" ? value : JSON.stringify(value);
}

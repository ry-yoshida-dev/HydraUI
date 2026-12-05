import { formatEntryText, type JsonValue, type WritableEntryType } from "@hydra-ui/core";

/**
 * A value a type change would give, as the type menu previews it: a string in single quotes, so that `'8'` and `8`
 * differ, or the words given for an empty one; null as `null`; anything else as it is edited.
 *
 * @param value - The value.
 * @param type - Its type.
 * @param emptyString - Words for an empty string.
 * @returns The preview.
 */
export function typePreviewOf(value: JsonValue, type: WritableEntryType, emptyString: string): string {
  if (typeof value === "string" && type === "string") {
    return value === "" ? emptyString : `'${value.replaceAll("'", "''")}'`;
  }
  return value === null ? "null" : formatEntryText(value, type);
}

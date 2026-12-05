import type { JsonValue } from "../json/JsonValue.js";
import type { EntryValueParseResult } from "./EntryValueParseResult.js";
import { formatEntryText } from "./formatEntryText.js";
import { isValueOfType } from "./isValueOfType.js";
import { parseEntryValue } from "./parseEntryValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const INVALID: EntryValueParseResult = { isValid: false };

/**
 * The value a key holds once its type is changed. Any value becomes null, and a string written as
 * {@link formatEntryText} writes it. A string becomes the number, boolean or list it reads as; a whole float becomes an
 * integer and an integer a float; null becomes an empty list, and a finite number or a boolean a list holding it. Other changes,
 * such as a boolean to a number, have no value.
 *
 * @param value - The value, of type `from`.
 * @param from - Type the value is kept as now.
 * @param to - Type to change it to.
 * @returns The value of type `to`, or a failure when the value cannot become one.
 * @throws {@link TypeError} If the value is not of type `from`.
 */
export function convertEntryValue(value: JsonValue, from: WritableEntryType, to: WritableEntryType): EntryValueParseResult {
  if (!isValueOfType(value, from)) {
    throw new TypeError(`${JSON.stringify(value)} is not of type ${from}`);
  }
  const converted: EntryValueParseResult = converting(value, from, to);
  return converted.isValid && isValueOfType(converted.value, to) ? converted : INVALID;
}

function converting(value: JsonValue, from: WritableEntryType, to: WritableEntryType): EntryValueParseResult {
  if (from === to) {
    return { isValid: true, value };
  }
  switch (to) {
    case "null":
      return { isValid: true, value: null };
    case "string":
      return { isValid: true, value: formatEntryText(value, from) };
    case "integer":
      if (typeof value === "string") {
        return from === "string" ? wholeNumberOf(value) : INVALID;
      }
      return from === "float" && typeof value === "number" && Number.isSafeInteger(value) ? { isValid: true, value } : INVALID;
    case "float":
      if (from === "integer") {
        return { isValid: true, value };
      }
      return from === "string" && typeof value === "string" ? parseEntryValue(value, "float") : INVALID;
    case "boolean":
      return from === "string" && typeof value === "string" ? parseEntryValue(value, "boolean") : INVALID;
    case "list":
      return listOf(value, from);
    default: {
      const unreachable: never = to;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}

/** A string read as a whole number, written as an integer or as a float with nothing after the point, such as `8.0`. */
function wholeNumberOf(text: string): EntryValueParseResult {
  const integer: EntryValueParseResult = parseEntryValue(text, "integer");
  if (integer.isValid) {
    return integer;
  }
  const float: EntryValueParseResult = parseEntryValue(text, "float");
  return float.isValid && typeof float.value === "number" && Number.isSafeInteger(float.value) ? float : INVALID;
}

function listOf(value: JsonValue, from: WritableEntryType): EntryValueParseResult {
  switch (from) {
    case "null":
      return { isValid: true, value: [] };
    case "string":
      return typeof value === "string" ? parseEntryValue(value, "list") : INVALID;
    case "float":
      // Infinite and not-a-number floats travel as strings, which a list would take as text.
      return typeof value === "number" ? { isValid: true, value: [value] } : INVALID;
    case "integer":
    case "boolean":
      return { isValid: true, value: [value] };
    case "list":
      return { isValid: true, value };
    default: {
      const unreachable: never = from;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}

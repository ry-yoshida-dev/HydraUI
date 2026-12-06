import type { JsonValue } from "../json/JsonValue.js";
import { isNonFiniteFloat, type NonFiniteFloat } from "./nonFiniteFloats.js";
import { formatListItem } from "./formatListItem.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const YAML_NON_FINITE: Readonly<Record<NonFiniteFloat, string>> = { Infinity: ".inf", "-Infinity": "-.inf", NaN: ".nan" };

/**
 * Text a value is edited as, which {@link parseEntryValue} reads back as the same value of the type: a string as it is,
 * a whole float with one decimal so that it still reads as a float, an infinite or not-a-number float as YAML writes it
 * (`.inf`, `-.inf`, `.nan`), null as empty text, a list as a YAML flow sequence such as `[a, 1, "b, c"]`, and anything
 * else as JSON.
 *
 * @param value - Value of the key.
 * @param type - Type the value is kept as.
 * @returns The text.
 */
export function formatEntryText(value: JsonValue, type: WritableEntryType): string {
  if (type === "float" && typeof value === "number" && Number.isInteger(value)) {
    return value.toFixed(1);
  }
  if (type === "float" && isNonFiniteFloat(value)) {
    return YAML_NON_FINITE[value];
  }
  if (type === "null" && value === null) {
    return "";
  }
  if (type === "list" && Array.isArray(value)) {
    return `[${value.map((item: JsonValue) => formatListItem(item)).join(", ")}]`;
  }
  return typeof value === "string" ? value : JSON.stringify(value);
}

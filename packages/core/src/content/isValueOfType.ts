import type { JsonValue } from "../json/JsonValue.js";
import { isNonFiniteFloat } from "./nonFiniteFloats.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Whether a value can be written as a type: a whole number JavaScript holds exactly for `integer`, a finite number or
 * `"Infinity"`, `"-Infinity"` or `"NaN"` for `float`, and an array of strings, finite numbers, booleans and nulls for `list`.
 *
 * @param value - The value.
 * @param type - The type.
 * @returns True if the value is of the type.
 */
export function isValueOfType(value: JsonValue, type: WritableEntryType): boolean {
  switch (type) {
    case "integer":
      return typeof value === "number" && Number.isSafeInteger(value);
    case "float":
      return (typeof value === "number" && Number.isFinite(value)) || isNonFiniteFloat(value);
    case "boolean":
      return typeof value === "boolean";
    case "string":
      return typeof value === "string";
    case "null":
      return value === null;
    case "list":
      return Array.isArray(value) && value.every((item: JsonValue) => isScalar(item));
    default: {
      const unreachable: never = type;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}

function isScalar(value: JsonValue): boolean {
  return value === null || typeof value === "string" || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value));
}

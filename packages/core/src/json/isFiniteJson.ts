import type { JsonValue } from "./JsonValue.js";

/**
 * Whether every number in a JSON value is finite, as JSON text requires: `JSON.stringify` writes `NaN` and the
 * infinities as `null`.
 *
 * @param value - The value.
 * @returns True if no number in it is `NaN` or infinite.
 */
export function isFiniteJson(value: JsonValue): boolean {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }
  if (value === null || typeof value !== "object") {
    return true;
  }
  return (Array.isArray(value) ? value : Object.values(value)).every((item: JsonValue) => isFiniteJson(item));
}

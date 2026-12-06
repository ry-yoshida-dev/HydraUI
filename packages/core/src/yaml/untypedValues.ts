import type { JsonValue } from "../json/JsonValue.js";

/** The value Hydra reads as missing: one the application must be given before the config loads. */
export const MISSING_VALUE = "???";

/** `${` not escaped with a backslash, which opens an interpolation. */
const INTERPOLATION_OPENING: RegExp = /(?<!\\)\$\{/;

/**
 * Whether a value as written is an interpolation, or a string holding one, such as `${model.width}` or
 * `out/${name}`: Hydra replaces it with what it refers to, so it has no type of its own.
 *
 * @param value - The value as written.
 * @returns True for a string holding an `${` not escaped.
 */
export function isInterpolation(value: JsonValue): boolean {
  return typeof value === "string" && INTERPOLATION_OPENING.test(value);
}

/**
 * Whether a value as written is `???`, which Hydra reads as missing.
 *
 * @param value - The value as written.
 * @returns True for `???`.
 */
export function isMissingValue(value: JsonValue): boolean {
  return value === MISSING_VALUE;
}

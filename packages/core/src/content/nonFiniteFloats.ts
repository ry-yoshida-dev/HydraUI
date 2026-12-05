import { INFINITY_PATTERN, NAN_PATTERN } from "../yaml/yamlScalars.js";

/**
 * Floats JSON cannot hold, as the protocol sends them: the strings for YAML's `.inf`, `-.inf` and `.nan`.
 */
export const NON_FINITE_FLOATS = ["Infinity", "-Infinity", "NaN"] as const;

/** A float JSON cannot hold. */
export type NonFiniteFloat = (typeof NON_FINITE_FLOATS)[number];

/**
 * Whether a value is one of the strings standing for a float JSON cannot hold.
 *
 * @param value - The value.
 * @returns True for `"Infinity"`, `"-Infinity"` and `"NaN"`.
 */
export function isNonFiniteFloat(value: unknown): value is NonFiniteFloat {
  return NON_FINITE_FLOATS.some((form: NonFiniteFloat) => form === value);
}

/**
 * Read YAML's spelling of a float JSON cannot hold, in any of the forms YAML allows (`.inf`, `.Inf`, `.INF`, `-.inf`,
 * `.nan`, `.NaN`, `.NAN`).
 *
 * @param text - Trimmed typed text.
 * @returns The protocol's string for it, or undefined for any other text.
 */
export function readNonFiniteFloat(text: string): NonFiniteFloat | undefined {
  if (NAN_PATTERN.test(text)) {
    return "NaN";
  }
  if (INFINITY_PATTERN.test(text)) {
    return text.startsWith("-") ? "-Infinity" : "Infinity";
  }
  return undefined;
}

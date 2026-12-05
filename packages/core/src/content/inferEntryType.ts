import { BOOLEAN_PATTERN, FLOAT_PATTERN, INTEGER_PATTERN, NULL_PATTERN } from "../yaml/yamlScalars.js";
import { readNonFiniteFloat } from "./nonFiniteFloats.js";
import { parseEntryValue } from "./parseEntryValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

/**
 * Guess the type text typed for a new value is meant as, the way YAML would read it: a whole number, another number
 * (`.inf` and `.nan` included), a boolean, null, a list in `[` and `]` that reads as one, or else a string. The type
 * guessed always reads the text with {@link parseEntryValue}: a whole number too large to hold exactly is a float, and
 * a number too large for a float is a string.
 *
 * @param text - Typed text.
 * @returns The type the text reads as.
 */
export function inferEntryType(text: string): WritableEntryType {
  const trimmed: string = text.trim();
  if (trimmed === "") {
    return "string";
  }
  if (INTEGER_PATTERN.test(trimmed) && parseEntryValue(trimmed, "integer").isValid) {
    return "integer";
  }
  if (readNonFiniteFloat(trimmed) !== undefined) {
    return "float";
  }
  if (FLOAT_PATTERN.test(trimmed) && parseEntryValue(trimmed, "float").isValid) {
    return "float";
  }
  if (BOOLEAN_PATTERN.test(trimmed)) {
    return "boolean";
  }
  if (NULL_PATTERN.test(trimmed)) {
    return "null";
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]") && parseEntryValue(trimmed, "list").isValid) {
    return "list";
  }
  return "string";
}

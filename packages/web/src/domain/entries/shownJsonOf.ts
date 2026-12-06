import { formatEntryText, isNonFiniteFloat, type JsonValue } from "@hydra-ui/core";

import { inlineValueOf } from "./inlineValueOf.js";

/**
 * A value as written, as the mark beside a key tells it: the given words when empty, YAML's spelling for a float, a
 * list in `[` and `]`, and anything else inline.
 *
 * @param value - The value.
 * @param isFloat - Whether a number is a float, so that whole ones keep a decimal.
 * @param emptyValue - Words for no value.
 * @returns The text.
 */
export function shownJsonOf(value: JsonValue, isFloat: boolean, emptyValue: string): string {
  if (value === null) {
    return emptyValue;
  }
  if (isFloat && (typeof value === "number" || isNonFiniteFloat(value))) {
    return formatEntryText(value, "float");
  }
  return inlineValueOf(value);
}

import { formatEntryText, isNonFiniteFloat, MISSING_VALUE, type ConfigField, type JsonValue } from "@hydra-ui/core";

import { describeValue } from "./describeValue.js";

/**
 * A field's final value as the mark beside a key tells it: `???` when missing, the given words when empty, YAML's
 * spelling for an infinite or not-a-number float, a list in `[` and `]`, and anything else inline.
 *
 * @param field - The field as composed.
 * @param emptyValue - Words for no value.
 * @returns The text.
 */
export function shownValueOf(field: ConfigField, emptyValue: string): string {
  if (field.isMissing) {
    return MISSING_VALUE;
  }
  return shownJsonOf(field.value, field.type === "float", emptyValue);
}

/**
 * A value as written, as the mark beside a key tells it, see {@link shownValueOf}.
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
  return Array.isArray(value) ? `[${describeValue(value)}]` : describeValue(value);
}

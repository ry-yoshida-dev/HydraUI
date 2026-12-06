import { MISSING_VALUE, type ConfigField } from "@hydra-ui/core";

import { shownJsonOf } from "./shownJsonOf.js";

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

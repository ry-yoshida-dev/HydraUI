import type { JsonValue } from "@hydra-ui/core";

import { describeValue } from "./describeValue.js";

/**
 * A value written on one line as a mark or a preview shows it: a list in `[` and `]`, anything else as
 * {@link describeValue} writes it.
 *
 * @param value - The value.
 * @returns The text.
 */
export function inlineValueOf(value: JsonValue): string {
  return Array.isArray(value) ? `[${describeValue(value)}]` : describeValue(value);
}

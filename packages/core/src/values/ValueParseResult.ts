import type { JsonValue } from "../json/JsonValue.js";

/**
 * What typed text must be but is not: a finite number, `true` or `false`, or a JSON list.
 */
export type ValueParseFailure = "number" | "boolean" | "list";

/**
 * Outcome of reading text typed into a field.
 */
export type ValueParseResult =
  { readonly isValid: true; readonly value: JsonValue } | { readonly isValid: false; readonly expected: ValueParseFailure };

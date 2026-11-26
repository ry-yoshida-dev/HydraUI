import type { JsonValue } from "../json/JsonValue.js";

/**
 * Value read from text typed for an entry, or the failure to read one.
 */
export type EntryValueParseResult = { readonly isValid: true; readonly value: JsonValue } | { readonly isValid: false };

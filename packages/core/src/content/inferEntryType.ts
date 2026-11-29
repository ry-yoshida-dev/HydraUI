import { parseEntryValue } from "./parseEntryValue.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const INTEGER: RegExp = /^[-+]?\d+$/;
const FLOAT: RegExp = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;

/**
 * Guess the type text typed for a new value is meant as, the way YAML would read it: a whole number, another number,
 * `true` or `false`, `null`, a list in `[` and `]` that reads as one, or else a string.
 *
 * @param text - Typed text.
 * @returns The type the text reads as.
 */
export function inferEntryType(text: string): WritableEntryType {
  const trimmed: string = text.trim();
  const lowered: string = trimmed.toLowerCase();
  if (trimmed === "") {
    return "string";
  }
  if (INTEGER.test(trimmed)) {
    return "integer";
  }
  if (FLOAT.test(trimmed)) {
    return "float";
  }
  if (lowered === "true" || lowered === "false") {
    return "boolean";
  }
  if (lowered === "null" || trimmed === "~") {
    return "null";
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]") && parseEntryValue(trimmed, "list").isValid) {
    return "list";
  }
  return "string";
}

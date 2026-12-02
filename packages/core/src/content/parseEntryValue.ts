import type { JsonValue } from "../json/JsonValue.js";
import { FLOAT_PATTERN, INTEGER_PATTERN, NULL_PATTERN, readBoolean } from "../yaml/yamlScalars.js";
import type { EntryValueParseResult } from "./EntryValueParseResult.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const INVALID: EntryValueParseResult = { isValid: false };

/**
 * Read text typed for a value of a type, with YAML 1.2's syntax for numbers, booleans and null. Lists are typed as items
 * separated by commas, optionally inside `[` and `]`, the way a YAML flow sequence is written; see
 * {@link parseListItem} for the items.
 *
 * @param text - Typed text.
 * @param type - Type to read it as.
 * @returns The value, or a failure when the text is not of the type, is a whole number JavaScript cannot hold exactly,
 *   or is a number too large for a float.
 */
export function parseEntryValue(text: string, type: WritableEntryType): EntryValueParseResult {
  const trimmed: string = text.trim();
  switch (type) {
    case "integer":
      return parseInteger(trimmed);
    case "float":
      return parseDecimal(trimmed);
    case "boolean": {
      const value: boolean | undefined = readBoolean(trimmed);
      return value === undefined ? INVALID : { isValid: true, value };
    }
    case "string":
      return { isValid: true, value: text };
    case "null":
      return { isValid: true, value: null };
    case "list":
      return parseList(trimmed);
    default: {
      const unreachable: never = type;
      throw new TypeError(`Unknown entry type: ${String(unreachable)}`);
    }
  }
}

/**
 * Read one item typed into a list: text in double or single quotes is a string as written, so it may hold commas or
 * look like a number; otherwise a number, a boolean, null, or else the text as a string, read the way
 * {@link parseEntryValue} reads them.
 *
 * @param text - Typed text.
 * @returns The item, or a failure for a broken quote, a nested list or mapping, a whole number JavaScript cannot hold
 *   exactly, or a number too large for a float.
 */
export function parseListItem(text: string): EntryValueParseResult {
  const trimmed: string = text.trim();
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    return parseQuoted(trimmed);
  }
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return INVALID;
  }
  const boolean: boolean | undefined = readBoolean(trimmed);
  if (boolean !== undefined) {
    return { isValid: true, value: boolean };
  }
  if (NULL_PATTERN.test(trimmed)) {
    return { isValid: true, value: null };
  }
  if (INTEGER_PATTERN.test(trimmed)) {
    return parseInteger(trimmed);
  }
  if (FLOAT_PATTERN.test(trimmed)) {
    return parseDecimal(trimmed);
  }
  return { isValid: true, value: trimmed };
}

/**
 * Whether typed text has a quote opened and not yet closed, so a comma typed now belongs to the item.
 *
 * @param text - Typed text.
 * @returns True inside an open quote.
 */
export function hasOpenQuote(text: string): boolean {
  return splitListItems(text) === undefined;
}

function parseInteger(text: string): EntryValueParseResult {
  const value: number = Number(text);
  return INTEGER_PATTERN.test(text) && Number.isSafeInteger(value) ? { isValid: true, value } : INVALID;
}

function parseDecimal(text: string): EntryValueParseResult {
  const value: number = Number(text);
  return FLOAT_PATTERN.test(text) && Number.isFinite(value) ? { isValid: true, value } : INVALID;
}

function parseQuoted(text: string): EntryValueParseResult {
  const quote: string = text.charAt(0);
  if (text.length < 2 || !text.endsWith(quote)) {
    return INVALID;
  }
  if (quote === "'") {
    // YAML writes a single quote inside single quotes as two.
    const inner: string = text.slice(1, -1);
    return inner.replaceAll("''", "").includes("'") ? INVALID : { isValid: true, value: inner.replaceAll("''", "'") };
  }
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "string" ? { isValid: true, value } : INVALID;
  } catch {
    return INVALID;
  }
}

function parseList(text: string): EntryValueParseResult {
  const isBracketed: boolean = text.startsWith("[") && text.endsWith("]");
  if (text.startsWith("[") !== isBracketed) {
    return INVALID;
  }
  const items: readonly string[] | undefined = splitListItems(isBracketed ? text.slice(1, -1) : text);
  if (items === undefined) {
    return INVALID;
  }
  const values: JsonValue[] = [];
  for (const item of items) {
    const parsed: EntryValueParseResult = parseListItem(item);
    if (!parsed.isValid) {
      return INVALID;
    }
    values.push(parsed.value);
  }
  return { isValid: true, value: values };
}

/** Items between commas outside quoted items, blank ones left out; undefined while a quote is open. */
function splitListItems(text: string): readonly string[] | undefined {
  const items: string[] = [];
  let quote: string | undefined;
  let start: number = 0;
  for (let index: number = 0; index < text.length; index += 1) {
    const character: string = text.charAt(index);
    if (quote === '"' && character === "\\") {
      index += 1;
    } else if (quote !== undefined) {
      quote = character === quote ? undefined : quote;
    } else if ((character === '"' || character === "'") && text.slice(start, index).trim() === "") {
      // Quotes open an item only at its start, so apostrophes inside plain text stay text.
      quote = character;
    } else if (character === ",") {
      items.push(text.slice(start, index));
      start = index + 1;
    }
  }
  if (quote !== undefined) {
    return undefined;
  }
  items.push(text.slice(start));
  return items.filter((item: string) => item.trim() !== "");
}

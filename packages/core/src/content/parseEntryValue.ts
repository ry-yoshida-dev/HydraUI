import type { JsonValue } from "../json/JsonValue.js";
import type { EntryValueParseResult } from "./EntryValueParseResult.js";
import type { WritableEntryType } from "./ValueEntryType.js";

const INTEGER: RegExp = /^[-+]?\d+$/;
const INVALID: EntryValueParseResult = { isValid: false };

/**
 * Read text typed for a value of a type. Lists are typed as items separated by commas, or as a JSON array.
 *
 * @param text - Typed text.
 * @param type - Type to read it as.
 * @returns The value, or a failure when the text is not of the type.
 */
export function parseEntryValue(text: string, type: WritableEntryType): EntryValueParseResult {
  const trimmed: string = text.trim();
  switch (type) {
    case "integer":
      return INTEGER.test(trimmed) ? { isValid: true, value: Number(trimmed) } : INVALID;
    case "float": {
      const value: number = Number(trimmed);
      return trimmed !== "" && Number.isFinite(value) ? { isValid: true, value } : INVALID;
    }
    case "boolean": {
      const lowered: string = trimmed.toLowerCase();
      return lowered === "true" || lowered === "false" ? { isValid: true, value: lowered === "true" } : INVALID;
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
 * Read one item typed into a list: a number, `true` or `false`, or else the text as a string.
 *
 * @param text - Typed text.
 * @returns The item.
 */
export function parseListItem(text: string): JsonValue {
  const trimmed: string = text.trim();
  const lowered: string = trimmed.toLowerCase();
  if (lowered === "true" || lowered === "false") {
    return lowered === "true";
  }
  const number: number = Number(trimmed);
  return trimmed !== "" && Number.isFinite(number) ? number : trimmed;
}

function parseList(text: string): EntryValueParseResult {
  if (text === "") {
    return { isValid: true, value: [] };
  }
  if (!text.startsWith("[")) {
    return {
      isValid: true,
      value: text
        .split(",")
        .filter((item: string) => item.trim() !== "")
        .map(parseListItem),
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return INVALID;
  }
  if (!Array.isArray(parsed)) {
    return INVALID;
  }
  const candidates: readonly unknown[] = parsed;
  const items: JsonValue[] = [];
  for (const item of candidates) {
    if (item !== null && typeof item !== "string" && typeof item !== "number" && typeof item !== "boolean") {
      return INVALID;
    }
    items.push(item);
  }
  return { isValid: true, value: items };
}

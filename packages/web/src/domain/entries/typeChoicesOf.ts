import {
  convertEntryValue,
  WRITABLE_ENTRY_TYPES,
  type EntryValueParseResult,
  type JsonValue,
  type WritableEntryType,
} from "@hydra-ui/core";

import type { TypeChoice } from "./TypeChoice.js";

/**
 * Every type a value can be written as, in the order offered, each with what the value would become.
 *
 * @param value - The value.
 * @param type - Type the value is kept as.
 * @returns The choices.
 */
export function typeChoicesOf(value: JsonValue, type: WritableEntryType): readonly TypeChoice[] {
  return WRITABLE_ENTRY_TYPES.map((candidate: WritableEntryType): TypeChoice => {
    if (candidate === type) {
      return { kind: "current", type: candidate };
    }
    const converted: EntryValueParseResult = convertEntryValue(value, type, candidate);
    return converted.isValid ? { kind: "available", type: candidate, value: converted.value } : { kind: "unavailable", type: candidate };
  });
}

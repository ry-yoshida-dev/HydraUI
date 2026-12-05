import { isInterpolation, isMissingValue, type FileValueEntry } from "@hydra-ui/core";

import type { EntryTypeCell } from "./EntryTypeCell.js";

/**
 * What the type column of a key shows.
 *
 * @param entry - The key.
 * @returns Its type, or why it has none.
 */
export function entryTypeCellOf(entry: FileValueEntry): EntryTypeCell {
  if (entry.type === "other") {
    return { kind: "other" };
  }
  if (isMissingValue(entry.value)) {
    return { kind: "missing" };
  }
  if (isInterpolation(entry.value)) {
    return { kind: "interpolation" };
  }
  return { kind: "typed", type: entry.type };
}

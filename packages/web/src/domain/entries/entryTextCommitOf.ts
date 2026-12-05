import { jsonEquals, type JsonValue, type WritableEntryType } from "@hydra-ui/core";

import type { EntryTextCommit } from "./EntryTextCommit.js";
import type { EntryTextReading } from "./EntryTextReading.js";

/**
 * What the text read from a key's box does to its value when Enter is pressed or the box is left; also tells whether
 * the text already says a value set from outside, so that the text need not be replaced.
 *
 * @param reading - The text read, from {@link readEntryText}.
 * @param type - Type the key's value is kept as.
 * @param value - The key's value.
 * @returns The commit.
 */
export function entryTextCommitOf(reading: EntryTextReading, type: WritableEntryType, value: JsonValue): EntryTextCommit {
  if (reading.kind !== "value") {
    return { kind: "reset" };
  }
  if (reading.type === type && jsonEquals(reading.value, value)) {
    return { kind: "kept" };
  }
  return { kind: "changed", type: reading.type, value: reading.value };
}

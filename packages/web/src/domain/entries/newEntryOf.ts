import { checkNewKey, parseEntryValue, type EntryValueParseResult, type FileEntry, type NewKeyProblem } from "@hydra-ui/core";

import type { NewEntryReading } from "./NewEntryReading.js";
import type { NewEntryType } from "./NewEntryType.js";
import type { NewKeyInput } from "./NewKeyInput.js";

/**
 * The key the form adding a new key adds: a key holding keys starts empty, and a value is read as its type.
 *
 * @param input - What was typed and chosen.
 * @param type - Type the key is added with, from {@link newEntryTypeOf}.
 * @param siblings - Keys already at the level, which the new key must not repeat.
 * @returns The key, or why it cannot be added.
 */
export function newEntryOf(input: NewKeyInput, type: NewEntryType, siblings: readonly FileEntry[]): NewEntryReading {
  const keyProblem: NewKeyProblem | undefined = checkNewKey(input.key, siblings);
  if (keyProblem !== undefined) {
    return { kind: "keyProblem", problem: keyProblem };
  }
  if (type === "mapping") {
    return { kind: "entry", entry: { kind: "mapping", key: input.key, comment: null, entries: [] } };
  }
  const parsed: EntryValueParseResult = parseEntryValue(input.valueText, type);
  if (!parsed.isValid) {
    return { kind: "invalidValue", type };
  }
  return { kind: "entry", entry: { kind: "value", key: input.key, type, value: parsed.value, comment: null } };
}

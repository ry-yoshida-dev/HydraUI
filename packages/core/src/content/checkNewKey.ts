import { checkKey } from "./checkKey.js";
import type { FileEntry } from "./FileEntry.js";
import type { NewKeyProblem } from "./NewKeyProblem.js";

/**
 * Check a key before adding it to a mapping: one {@link checkKey} accepts that no sibling has.
 *
 * @param key - Key as typed.
 * @param siblings - Keys already in the mapping.
 * @returns What is wrong with the key, or undefined if it can be added.
 */
export function checkNewKey(key: string, siblings: readonly FileEntry[]): NewKeyProblem | undefined {
  return checkKey(key, [(candidate: string) => (siblings.some((entry: FileEntry) => entry.key === candidate) ? "duplicate" : undefined)]);
}

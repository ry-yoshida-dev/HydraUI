import type { FileEntry } from "./FileEntry.js";
import type { NewKeyProblem } from "./NewKeyProblem.js";

const INVALID_CHARACTERS: RegExp = /[.[\]]/;

/**
 * Check a key before adding it to a mapping. Dots and brackets are refused because config paths use them to reach
 * nested keys, and so is space around the key, which YAML would drop.
 *
 * @param key - Key as typed.
 * @param siblings - Keys already in the mapping.
 * @returns What is wrong with the key, or undefined if it can be added.
 */
export function checkNewKey(key: string, siblings: readonly FileEntry[]): NewKeyProblem | undefined {
  if (key.trim() === "") {
    return "empty";
  }
  if (key !== key.trim() || INVALID_CHARACTERS.test(key)) {
    return "invalid";
  }
  return siblings.some((entry: FileEntry) => entry.key === key) ? "duplicate" : undefined;
}

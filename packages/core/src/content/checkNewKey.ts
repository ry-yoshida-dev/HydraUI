import type { FileEntry } from "./FileEntry.js";
import type { NewKeyProblem } from "./NewKeyProblem.js";

const PATH_CHARACTERS: RegExp = /[.[\]]/;

/**
 * Check a key before adding it to a mapping. Dots and brackets are refused because config paths use them to reach
 * nested keys, and so is space around the key, which YAML would drop.
 *
 * @param key - Key as typed.
 * @param siblings - Keys already in the mapping.
 * @returns What is wrong with the key, or undefined if it can be added.
 */
export function checkNewKey(key: string, siblings: readonly FileEntry[]): NewKeyProblem | undefined {
  return checkKey(key, (candidate: string) => siblings.some((entry: FileEntry) => entry.key === candidate));
}

/**
 * Check a key a new key or reference is written with: not blank, without space around it or the characters config
 * paths use, and not taken.
 *
 * @param key - Key as typed.
 * @param isTaken - Whether a key is used already.
 * @param refused - Further characters the key cannot hold.
 * @returns What is wrong with the key, or undefined if it can be written.
 */
export function checkKey(key: string, isTaken: (key: string) => boolean, refused?: RegExp): NewKeyProblem | undefined {
  if (key.trim() === "") {
    return "empty";
  }
  if (key !== key.trim() || PATH_CHARACTERS.test(key) || refused?.test(key) === true) {
    return "invalid";
  }
  return isTaken(key) ? "duplicate" : undefined;
}

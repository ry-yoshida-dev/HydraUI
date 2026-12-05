import type { CheckedEntry } from "./CheckedEntry.js";

/**
 * A row checked for deletion as the dialog asking about it names it: a key, or a reference by the key it is placed at.
 */
export interface CheckedName {
  readonly kind: CheckedEntry["kind"];
  readonly name: string;
}

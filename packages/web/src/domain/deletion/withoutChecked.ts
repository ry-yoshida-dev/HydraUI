import type { FileDraft } from "@hydra-ui/core";

import type { CheckedEntry } from "./CheckedEntry.js";

/**
 * Keys of a file with the rows checked in a level deleted: its keys from the level, and its references from the
 * defaults list.
 *
 * @param draft - Keys of the file as edited.
 * @param checked - Rows checked.
 * @param level - Keys leading to the level the rows are in.
 * @returns The keys without the rows.
 * @throws {@link RangeError} Or another error of the draft, if it cannot take the deletion.
 */
export function withoutChecked(draft: FileDraft, checked: readonly CheckedEntry[], level: readonly string[]): FileDraft {
  const keys: readonly (readonly string[])[] = checked
    .filter((entry: CheckedEntry) => entry.kind === "key")
    .map((entry: CheckedEntry) => [...level, entry.key]);
  const references: ReadonlySet<string> = new Set(
    checked.filter((entry: CheckedEntry) => entry.kind === "reference").map((entry: CheckedEntry) => entry.key),
  );
  return draft.without(keys).withoutReferences(references);
}

import type { ConfigReference, FileDraft, FileEntry } from "@hydra-ui/core";

import type { CheckedEntry } from "./CheckedEntry.js";

/**
 * Whether a checked row is still in the level shown, so that a check of a row gone, as after an undo removed its key,
 * is dropped and the count and the dialog agree.
 *
 * @param entry - The checked row.
 * @param draft - Keys of the file as edited.
 * @param level - Keys leading to the level shown; references are only at the top of the file.
 * @returns True while the level still has the row.
 */
export function isCheckPresent(entry: CheckedEntry, draft: FileDraft, level: readonly string[]): boolean {
  switch (entry.kind) {
    case "key":
      return (draft.entriesAt(level) ?? []).some((candidate: FileEntry) => candidate.key === entry.key);
    case "reference":
      return level.length === 0 && draft.references.some((reference: ConfigReference) => reference.key === entry.key);
    default: {
      const unreachable: never = entry;
      throw new TypeError(`Unknown checked entry: ${JSON.stringify(unreachable)}`);
    }
  }
}

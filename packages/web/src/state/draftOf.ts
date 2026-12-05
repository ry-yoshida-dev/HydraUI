import { DraftRefusal, FileDraft, type ConfigFileContent } from "@hydra-ui/core";

import type { DraftChange } from "./DraftChange.js";

/**
 * Keys of a file with changes made on top. A change made on keys that have since been replaced may no longer fit, as
 * when its key was deleted elsewhere; it is left out.
 *
 * @param content - The file as saved.
 * @param changes - Changes, the earliest first.
 * @returns The draft.
 * @throws {@link DraftRefusal} If the top of the file is not a mapping of keys.
 */
export function draftOf(content: ConfigFileContent, changes: readonly DraftChange[]): FileDraft {
  return changes.reduce((current: FileDraft, change: DraftChange) => {
    try {
      return change(current);
    } catch (error: unknown) {
      if (isRefusal(error)) {
        return current;
      }
      throw error;
    }
  }, FileDraft.of(content));
}

/**
 * Whether an error is a draft refusing a change the keys cannot take, as opposed to a fault of the program.
 *
 * @param error - What a change threw.
 * @returns True for the error a draft throws for a change it refuses.
 */
export function isRefusal(error: unknown): error is DraftRefusal {
  return error instanceof DraftRefusal;
}

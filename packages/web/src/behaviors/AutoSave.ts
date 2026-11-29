import type { FileDraft } from "@hydra-ui/core";

import type { AutoSaveState } from "./AutoSaveState.js";
import type { DraftChange } from "./DraftChange.js";

/**
 * A config file saved as it is changed, see {@link useAutoSave}.
 */
export interface AutoSave {
  /** Keys of the file with the changes not saved yet on top; undefined while none are read or the file is not a mapping. */
  readonly draft: FileDraft | undefined;
  readonly state: AutoSaveState;
  /** Make a change and save it. */
  readonly change: (change: DraftChange) => void;
  /** Send the changes again after a failed save. */
  readonly retry: () => void;
  /** Drop the changes not saved yet. */
  readonly discard: () => void;
}

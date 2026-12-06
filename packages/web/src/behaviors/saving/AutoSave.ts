import type { FileDraft } from "@hydra-ui/core";

import type { DraftChange } from "@/state/DraftChange.js";
import type { SaveProgress } from "@/state/SaveProgress.js";

/**
 * The file shown, saved as it is changed, see {@link useAutoSave}.
 */
export interface AutoSave {
  /** Keys of the file with the changes not saved yet on top; undefined while none are read or the file is not a mapping. */
  readonly draft: FileDraft | undefined;
  readonly progress: SaveProgress;
  /**
   * Make a change and save it. A change the keys cannot take, such as a value of the wrong type, a key already there or
   * a reference in a `defaults` key that is not a list, is refused and nothing is saved.
   *
   * @returns The error refusing the change, a `NoFileShownRefusal` while no file is shown, or undefined once it is
   *   made.
   */
  readonly change: (change: DraftChange) => Error | undefined;
  /** Send the changes again after a failed save. */
  readonly retry: () => void;
  /** Drop the changes not saved yet, even while a save is in flight. */
  readonly discard: () => void;
}

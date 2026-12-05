import type { DraftChangeHandler } from "@/state/DraftChangeHandler.js";

/**
 * Changes made to the file shown, and the last one it refused, see {@link useDraftChanges}.
 */
export interface DraftChanges {
  /** Why the file shown refused the last change made in its rows; undefined once dismissed or for another file. */
  readonly refusal: string | undefined;
  readonly dismissRefusal: () => void;
  /** Make a change in a row; a refusal is kept to be told in a notice. */
  readonly change: DraftChangeHandler;
  /** Add a key or a reference; a refusal is left to the form adding it to tell. */
  readonly add: DraftChangeHandler;
}

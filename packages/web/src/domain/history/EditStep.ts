import type { FileEntry } from "@hydra-ui/core";

import type { EditSummary } from "./EditSummary.js";

/**
 * One save of a file that can be undone and redone: the keys before and after it.
 */
export interface EditStep {
  /** File relative to the config directory. */
  readonly path: string;
  readonly before: readonly FileEntry[];
  readonly after: readonly FileEntry[];
  /** Revision of the file in the state the step was last left in; another one means the file changed since. */
  readonly revision: string;
  readonly summary: EditSummary;
}

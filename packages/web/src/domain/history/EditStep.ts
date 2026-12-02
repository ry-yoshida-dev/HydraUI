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
  readonly summary: EditSummary;
}

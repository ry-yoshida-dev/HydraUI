import type { ConfigFileContent } from "@hydra-ui/core";

import type { DraftChange } from "./DraftChange.js";
import type { SaveProgress } from "./SaveProgress.js";

/**
 * Changes of one file not saved yet, see {@link FileSaver}.
 */
export interface FileSaveState {
  /** The file as last saved or as it was when the changes began; undefined while there are none. */
  readonly base: ConfigFileContent | undefined;
  /** Changes sent or waiting to be sent, the earliest first, made again on top of `base` to show them. */
  readonly changes: readonly DraftChange[];
  readonly progress: SaveProgress;
}

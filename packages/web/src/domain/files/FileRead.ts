import type { ConfigFileContent } from "@hydra-ui/core";

import type { ReadProgress } from "./ReadProgress.js";

/**
 * The progress of reading one file, tied to its path so that it is never shown for another.
 */
export interface FileRead {
  readonly path: string;
  readonly state: ReadProgress<ConfigFileContent>;
}

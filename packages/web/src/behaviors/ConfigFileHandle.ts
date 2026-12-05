import type { ConfigFileContent } from "@hydra-ui/core";

import type { ReadProgress } from "@/domain/files/ReadProgress.js";

/**
 * A config file read through a session, see {@link useConfigFile}.
 */
export interface ConfigFileHandle {
  readonly state: ReadProgress<ConfigFileContent>;
  /** Show content the server answered with, such as the file as saved; ignored once another file was read. */
  readonly replace: (content: ConfigFileContent) => void;
  /** Read the file again. */
  readonly reload: () => void;
}

import type { ConfigSource } from "@hydra-ui/core";

import type { SourceNodeProps } from "./SourceNodeProps.js";

/**
 * Props of {@link SourceBranch}: those of its config's box, which it hands on to the boxes of the configs it loads.
 */
export interface SourceBranchProps extends Omit<SourceNodeProps, "source"> {
  /** The config, with the configs its defaults list loads as its children. */
  readonly source: ConfigSource;
}

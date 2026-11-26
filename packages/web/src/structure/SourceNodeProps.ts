import type { ConfigSource } from "@hydra-ui/core";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";

/**
 * Props of {@link SourceNode}.
 */
export interface SourceNodeProps {
  readonly source: ConfigSource;
  readonly selectedFile: string | undefined;
  readonly onSelectFile: ((path: string) => void) | undefined;
  readonly labels: ExplorerLabels;
}

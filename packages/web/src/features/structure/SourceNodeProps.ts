import type { ConfigSource } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { DependencyRole } from "@/domain/structure/DependencyRole.js";

/**
 * Props of {@link SourceNode}.
 */
export interface SourceNodeProps {
  readonly source: ConfigSource;
  readonly selectedFile: string | undefined;
  readonly onSelectFile: ((path: string) => void) | undefined;
  /** Filter text; a box whose file or config path does not contain it is dimmed. */
  readonly filter: string;
  readonly labels: ExplorerLabels;
  /** How a config relates to the chosen config through dependencies, if it does and they are shown. */
  readonly roleOf: (configPath: string) => DependencyRole | undefined;
}

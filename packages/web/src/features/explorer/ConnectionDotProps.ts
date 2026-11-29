import type { ConnectionState } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ConnectionDot}.
 */
export interface ConnectionDotProps {
  readonly connection: ConnectionState;
  readonly labels: ExplorerLabels;
}

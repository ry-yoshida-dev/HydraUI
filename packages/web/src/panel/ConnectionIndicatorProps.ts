import type { ConnectionState } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";

/**
 * Props of {@link ConnectionIndicator}.
 */
export interface ConnectionIndicatorProps {
  readonly connection: ConnectionState;
  readonly labels: ConfigPanelLabels;
}

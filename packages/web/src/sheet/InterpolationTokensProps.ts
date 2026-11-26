import type { DocumentIndex, InterpolationToken } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";

/**
 * Props of {@link InterpolationTokens}.
 */
export interface InterpolationTokensProps {
  readonly tokens: readonly InterpolationToken[];
  readonly index: DocumentIndex;
  readonly onJump: (path: string) => void;
  readonly labels: ConfigPanelLabels;
}

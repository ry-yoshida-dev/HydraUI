import type { CommandLineOverride } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";

/**
 * Props of {@link CommandLine}.
 */
export interface CommandLineProps {
  readonly overrides: readonly CommandLineOverride[];
  readonly onCopy: () => void;
  readonly labels: ConfigPanelLabels;
}

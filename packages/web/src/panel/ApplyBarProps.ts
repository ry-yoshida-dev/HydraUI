import type { CommandLineOverride, SessionSnapshot } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";
import type { PanelStatus } from "./PanelStatus.js";

/**
 * Props of {@link ApplyBar}.
 */
export interface ApplyBarProps {
  readonly snapshot: SessionSnapshot;
  readonly status: PanelStatus;
  /** Apply shortcut as shown to the user, such as `⌘↵`. */
  readonly shortcut: string;
  readonly onApply: () => void;
  readonly onDiscard: () => void;
  readonly onLiveApplyChange: (isLiveApply: boolean) => void;
  /** Narrow the sheet to what applying would change. */
  readonly onShowPending: () => void;
  /** Overrides of the command line reproducing the draft. */
  readonly overrides: readonly CommandLineOverride[];
  readonly onCopyCommand: () => void;
  readonly labels: ConfigPanelLabels;
}

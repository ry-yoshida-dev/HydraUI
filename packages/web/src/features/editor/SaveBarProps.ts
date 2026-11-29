import type { RequestState } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { SaveState } from "./SaveState.js";

/**
 * Props of {@link SaveBar}.
 */
export interface SaveBarProps {
  readonly changeCount: number;
  readonly save: SaveState;
  /** Progress of the latest apply. */
  readonly application: RequestState;
  /** Whether saving also applies. */
  readonly isAutoApply: boolean;
  /** Whether the application runs with an older config than the saved files give. */
  readonly hasUnapplied: boolean;
  readonly isConnected: boolean;
  readonly onSave: () => void;
  /** Stops waiting for the save in progress. */
  readonly onCancel: () => void;
  readonly onDiscard: () => void;
  readonly onReload: () => void;
  readonly onApply: () => void;
  readonly labels: ExplorerLabels;
}

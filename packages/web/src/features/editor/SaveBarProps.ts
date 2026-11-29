import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import type { SaveState } from "./SaveState.js";

/**
 * Props of {@link SaveBar}.
 */
export interface SaveBarProps {
  readonly changeCount: number;
  readonly save: SaveState;
  readonly onSave: () => void;
  readonly onDiscard: () => void;
  readonly onReload: () => void;
  readonly labels: ExplorerLabels;
}

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { SaveProgress } from "@/state/SaveProgress.js";

/**
 * Props of {@link SaveStatus}.
 */
export interface SaveStatusProps {
  readonly progress: SaveProgress;
  readonly labels: ExplorerLabels;
}

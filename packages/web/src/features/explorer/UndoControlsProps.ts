import type { EditStep } from "@/domain/history/EditStep.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link UndoControls}.
 */
export interface UndoControlsProps {
  /** Steps that can be undone, the latest last. */
  readonly undoSteps: readonly EditStep[];
  /** Steps that can be made again, the latest undone last. */
  readonly redoSteps: readonly EditStep[];
  /** Undo the latest steps. */
  readonly onUndo: (count: number) => void;
  readonly onRedo: () => void;
  readonly labels: ExplorerLabels;
}

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link DeleteConfirmation}.
 */
export interface DeleteConfirmationProps {
  readonly isOpen: boolean;
  /** Keys about to be deleted. */
  readonly keys: readonly string[];
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly labels: ExplorerLabels;
}

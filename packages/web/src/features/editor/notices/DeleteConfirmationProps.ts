import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { CheckedName } from "@/domain/deletion/CheckedName.js";

/**
 * Props of {@link DeleteConfirmation}.
 */
export interface DeleteConfirmationProps {
  readonly isOpen: boolean;
  /** Keys and references about to be deleted. */
  readonly entries: readonly CheckedName[];
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly labels: ExplorerLabels;
}

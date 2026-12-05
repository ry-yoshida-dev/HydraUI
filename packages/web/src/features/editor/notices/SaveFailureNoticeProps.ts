import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link SaveFailureNotice}.
 */
export interface SaveFailureNoticeProps {
  /** Why the save failed. */
  readonly message: string;
  /** Whether the changes can be sent again, as when connected. */
  readonly canRetry: boolean;
  readonly onRetry: () => void;
  /** Drops the changes not saved and reads the file again. */
  readonly onDiscard: () => void;
  readonly labels: ExplorerLabels;
}

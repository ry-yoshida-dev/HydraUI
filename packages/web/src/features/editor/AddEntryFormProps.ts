import type { FileEntry } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link AddEntryForm}.
 */
export interface AddEntryFormProps {
  readonly isOpen: boolean;
  /** Keys already at this level, which a new key must not repeat. */
  readonly siblings: readonly FileEntry[];
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly onAdd: (entry: FileEntry) => void;
  readonly labels: ExplorerLabels;
}

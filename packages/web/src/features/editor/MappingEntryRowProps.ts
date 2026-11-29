import type { FileMappingEntry } from "@hydra-ui/core";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";

/**
 * Props of {@link MappingEntryRow}.
 */
export interface MappingEntryRowProps {
  readonly entry: FileMappingEntry;
  readonly isAdded: boolean;
  /** Edits below the key. */
  readonly changeCount: number;
  readonly isChecked: boolean;
  readonly onCheck: (isChecked: boolean) => void;
  readonly onOpen: () => void;
  readonly labels: ExplorerLabels;
}

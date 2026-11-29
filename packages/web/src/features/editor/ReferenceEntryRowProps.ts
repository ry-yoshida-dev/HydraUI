import type { ConfigReference } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ReferenceEntryRow}.
 */
export interface ReferenceEntryRowProps {
  readonly reference: ConfigReference;
  /** Options of the reference's group: file names in its folder without `.yaml`. */
  readonly options: readonly string[];
  readonly isChecked: boolean;
  /** Selects the row for deletion; undefined when the server does not let keys be deleted, which hides the check box. */
  readonly onCheck: ((isChecked: boolean) => void) | undefined;
  readonly onChoose: (option: string) => void;
  /** Open the referenced file; undefined when the file is not in the config directory or cannot be opened here. */
  readonly onOpen: (() => void) | undefined;
  /** Filter text to highlight in the key. */
  readonly query: string;
  /** Button opening the key's explanation; undefined when it has none. */
  readonly docButton?: ReactNode;
  readonly labels: ExplorerLabels;
}

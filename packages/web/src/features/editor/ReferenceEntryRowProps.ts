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
  /** Selects the row for deletion. */
  readonly onCheck: (isChecked: boolean) => void;
  /** Why the row cannot be selected for deletion, shown on its disabled check box; undefined when it can. */
  readonly checkDisabledReason: string | undefined;
  readonly onChoose: (option: string) => void;
  /** Open the referenced file; undefined when the file is not in the config directory or cannot be opened here. */
  readonly onOpen: (() => void) | undefined;
  /** Filter text to highlight in the key. */
  readonly query: string;
  /** Button opening the key's explanation; undefined when it has none. */
  readonly docButton?: ReactNode;
  readonly labels: ExplorerLabels;
}

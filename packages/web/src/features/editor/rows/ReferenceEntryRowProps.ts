import type { ConfigReference } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ReferenceOpening } from "@/domain/references/ReferenceOpening.js";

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
  /** Opening the referenced file, or why it cannot be, as when it is not in the config directory. */
  readonly onOpen: ReferenceOpening;
  /** Filter text to highlight in the key. */
  readonly query: string;
  /** Button opening the key's explanation; undefined when it has none. */
  readonly docButton?: ReactNode;
  readonly labels: ExplorerLabels;
}

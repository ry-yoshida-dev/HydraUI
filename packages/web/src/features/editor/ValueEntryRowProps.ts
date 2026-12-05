import type { FileValueEntry, FinalValue, JsonValue, WritableEntryType } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ValueEntryRow}.
 */
export interface ValueEntryRowProps {
  readonly entry: FileValueEntry;
  readonly isChecked: boolean;
  /** Selects the row for deletion. */
  readonly onCheck: (isChecked: boolean) => void;
  /** Why the row cannot be selected for deletion, shown on its disabled check box; undefined when it can. */
  readonly checkDisabledReason: string | undefined;
  /** Change the value, its type included. */
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  /** What became of the value once the config was composed; undefined when that is not known, which shows no mark. */
  readonly finalValue: FinalValue | undefined;
  /** Open another file, such as the one that overrode the value; without it, none can be opened. */
  readonly onOpenFile: ((path: string) => void) | undefined;
  /** Filter text to mark in the key; blank marks nothing. */
  readonly query: string;
  /** Button opening the key's explanation; undefined when it has none. */
  readonly docButton?: ReactNode;
  readonly labels: ExplorerLabels;
}

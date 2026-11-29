import type { FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";
import type { ReactNode } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ValueEntryRow}.
 */
export interface ValueEntryRowProps {
  readonly entry: FileValueEntry;
  readonly isChecked: boolean;
  /** Selects the row for deletion; undefined when the server does not let keys be deleted, which hides the check box. */
  readonly onCheck: ((isChecked: boolean) => void) | undefined;
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  /** Filter text to mark in the key; blank marks nothing. */
  readonly query: string;
  /** Button opening the key's explanation; undefined when it has none. */
  readonly docButton?: ReactNode;
  readonly labels: ExplorerLabels;
}

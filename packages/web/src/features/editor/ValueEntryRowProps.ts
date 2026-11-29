import type { FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ValueEntryRow}.
 */
export interface ValueEntryRowProps {
  readonly entry: FileValueEntry;
  readonly isChecked: boolean;
  readonly onCheck: (isChecked: boolean) => void;
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  /** Filter text to mark in the key; blank marks nothing. */
  readonly query: string;
  readonly labels: ExplorerLabels;
}

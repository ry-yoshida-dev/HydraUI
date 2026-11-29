import type { EntryState, FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ValueEntryRow}.
 */
export interface ValueEntryRowProps {
  readonly entry: FileValueEntry;
  readonly state: EntryState;
  /** The key as saved, offered to return to when the value changed. */
  readonly saved: FileValueEntry | undefined;
  readonly isChecked: boolean;
  readonly onCheck: (isChecked: boolean) => void;
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  readonly onReset: () => void;
  /** Filter text to mark in the key; blank marks nothing. */
  readonly query: string;
  readonly labels: ExplorerLabels;
}

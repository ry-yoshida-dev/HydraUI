import type { FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link EntryValueControl}.
 */
export interface EntryValueControlProps {
  readonly id: string;
  readonly entry: FileValueEntry;
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  readonly labels: ExplorerLabels;
}

import type { FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link EntryTypeButton}.
 */
export interface EntryTypeButtonProps {
  readonly entry: FileValueEntry;
  /** Type of the text being typed for a key holding no value, shown in place of its own; undefined when none is typed. */
  readonly guessedType: WritableEntryType | undefined;
  /** Change the value's type, with the value it becomes. */
  readonly onChangeType: (type: WritableEntryType, value: JsonValue) => void;
  readonly labels: ExplorerLabels;
}

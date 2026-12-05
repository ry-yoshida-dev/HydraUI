import type { FileValueEntry, JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link EntryValueControl}.
 */
export interface EntryValueControlProps {
  /** Id of the control, for the label naming it. */
  readonly id: string;
  readonly entry: FileValueEntry;
  /** Whether the value must be given before the config loads, which marks its box. */
  readonly isRequired: boolean;
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  /** Called with the type of the text typed into a key holding no value; undefined when none is typed. */
  readonly onTypeGuess: (type: WritableEntryType | undefined) => void;
  readonly labels: ExplorerLabels;
}

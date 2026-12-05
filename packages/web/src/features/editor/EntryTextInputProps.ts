import type { JsonValue, WritableEntryType } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link EntryTextInput}.
 */
export interface EntryTextInputProps {
  readonly id: string;
  /** Type the value is kept as. */
  readonly type: "integer" | "float" | "string" | "null";
  readonly value: JsonValue;
  /** Whether the key holds no value, null or `???`, so that text typed takes the type it reads as. */
  readonly hasNoValue: boolean;
  /** Whether the value must be given before the config loads, which marks the box. */
  readonly isRequired: boolean;
  /** Accessible name. */
  readonly label: string;
  /** Called with a valid value and its type when Enter is pressed or the box is left, and with each value stepped to. */
  readonly onChange: (type: WritableEntryType, value: JsonValue) => void;
  /** Called with the type of the text typed while a key holding no value is typed into; undefined when none is typed. */
  readonly onTypeGuess: (type: WritableEntryType | undefined) => void;
  readonly labels: ExplorerLabels;
}

import type { JsonValue } from "@hydra-ui/core";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link EntryTextInput}.
 */
export interface EntryTextInputProps {
  readonly id: string;
  readonly type: "integer" | "float" | "string";
  readonly value: JsonValue;
  /** Accessible name. */
  readonly label: string;
  /** Called with each valid value typed or stepped to. */
  readonly onChange: (value: JsonValue) => void;
  readonly labels: ExplorerLabels;
}

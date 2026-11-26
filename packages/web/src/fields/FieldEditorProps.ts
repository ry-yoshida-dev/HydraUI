import type { ConfigField, JsonValue } from "@hydra-ui/core";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";

/**
 * Props of the editors of one field.
 */
export interface FieldEditorProps {
  readonly field: ConfigField;
  /** Value to show: the edit if there is one, otherwise the composed value. */
  readonly value: JsonValue;
  readonly onCommit: (value: JsonValue) => void;
  readonly labels: ConfigPanelLabels;
  /** Take the keyboard focus when shown, such as after choosing to replace an interpolation. */
  readonly isAutoFocused?: boolean;
}

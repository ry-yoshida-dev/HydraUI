import type { ReactElement } from "react";

import { Toggle } from "../controls/Toggle.js";
import type { FieldEditorProps } from "./FieldEditorProps.js";

/**
 * Switch of a boolean field, committing on every change.
 *
 * @returns The switch.
 */
export function BooleanFieldEditor({ field, value, onCommit, isAutoFocused = false }: FieldEditorProps): ReactElement {
  const isOn: boolean = value === true;
  return <Toggle isOn={isOn} text={isOn ? "true" : "false"} label={field.path} isAutoFocused={isAutoFocused} onChange={onCommit} />;
}

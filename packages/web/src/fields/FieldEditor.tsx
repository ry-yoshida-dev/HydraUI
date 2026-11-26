import type { ReactElement } from "react";

import { BooleanFieldEditor } from "./BooleanFieldEditor.js";
import { ChoiceFieldEditor } from "./ChoiceFieldEditor.js";
import type { FieldEditorProps } from "./FieldEditorProps.js";
import { TextFieldEditor } from "./TextFieldEditor.js";

/**
 * Editor matching the field's value type.
 *
 * @returns The editor.
 */
export function FieldEditor(props: FieldEditorProps): ReactElement {
  switch (props.field.type) {
    case "boolean":
      return <BooleanFieldEditor {...props} />;
    case "enum":
      return <ChoiceFieldEditor {...props} />;
    case "integer":
    case "float":
    case "string":
    case "list":
    case "any":
      return <TextFieldEditor {...props} />;
    default: {
      const unreachable: never = props.field.type;
      throw new TypeError(`Unknown value type: ${String(unreachable)}`);
    }
  }
}

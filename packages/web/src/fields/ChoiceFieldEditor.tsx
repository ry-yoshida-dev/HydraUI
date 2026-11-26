import type { ReactElement } from "react";

import { SegmentedControl } from "../controls/SegmentedControl.js";
import type { FieldEditorProps } from "./FieldEditorProps.js";

const MAX_SEGMENTS = 3;
const MAX_SEGMENT_CHARACTERS = 16;

/**
 * Enum members as segments when a few short names fit, otherwise as a drop-down; commits on every change.
 *
 * @returns The segments or drop-down.
 */
export function ChoiceFieldEditor({ field, value, onCommit, isAutoFocused = false }: FieldEditorProps): ReactElement {
  const current: string = typeof value === "string" ? value : "";
  const isCompact: boolean = field.choices.length <= MAX_SEGMENTS && field.choices.join("").length <= MAX_SEGMENT_CHARACTERS;
  if (isCompact) {
    return (
      <SegmentedControl
        label={field.path}
        value={current}
        onChange={onCommit}
        options={field.choices.map((choice: string) => ({ value: choice, content: choice, label: choice }))}
      />
    );
  }
  return (
    <select
      className="hui-select"
      aria-label={field.path}
      autoFocus={isAutoFocused}
      value={current}
      onChange={(event) => onCommit(event.target.value)}
    >
      {field.choices.map((choice: string) => (
        <option key={choice} value={choice}>
          {choice}
        </option>
      ))}
    </select>
  );
}

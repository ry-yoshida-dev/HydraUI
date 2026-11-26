import { stepNumber, ValueText, type ValueParseResult } from "@hydra-ui/core";
import { useId, type KeyboardEvent, type ReactElement } from "react";

import { useDraftText } from "../hooks/useDraftText.js";
import type { FieldEditorProps } from "./FieldEditorProps.js";

const VALUE_TEXT: ValueText = new ValueText();

/**
 * Text box for numbers, strings, lists and untyped values. Enter or leaving the box commits a valid value and Escape
 * reverts; on numbers the arrow keys step and commit at once, ten times further with Shift.
 *
 * @returns The text box and the reason the text is invalid, if it is.
 */
export function TextFieldEditor({ field, value, onCommit, labels, isAutoFocused = false }: FieldEditorProps): ReactElement {
  const errorId: string = useId();
  const committed: string = field.isMissing && value === null ? "" : VALUE_TEXT.format(value, field.type);
  const draft = useDraftText(committed);
  const parsed: ValueParseResult | undefined = draft.text === committed ? undefined : VALUE_TEXT.parse(draft.text, field.type);
  const isNumeric: boolean = field.type === "integer" || field.type === "float";

  const commit = (): void => {
    if (parsed === undefined || (field.isMissing && draft.text === "")) {
      return;
    }
    if (parsed.isValid) {
      onCommit(parsed.value);
    } else {
      draft.revert();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      commit();
    } else if (event.key === "Escape") {
      draft.revert();
    } else if (isNumeric && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      const current: ValueParseResult = VALUE_TEXT.parse(draft.text, field.type);
      if (current.isValid && typeof current.value === "number") {
        event.preventDefault();
        const next: number = stepNumber(current.value, event.key === "ArrowUp" ? 1 : -1, field.type, event.shiftKey);
        draft.setText(VALUE_TEXT.format(next, field.type));
        onCommit(next);
      }
    }
  };

  const isInvalid: boolean = parsed?.isValid === false;
  return (
    <>
      <input
        type="text"
        className={["hui-input", isNumeric ? "hui-numeric" : "", field.isMissing && draft.text === "" ? "hui-missing" : ""]
          .filter(Boolean)
          .join(" ")}
        inputMode={isNumeric ? "decimal" : undefined}
        spellCheck={false}
        autoFocus={isAutoFocused}
        autoComplete="off"
        value={draft.text}
        placeholder={field.isMissing ? labels.missing : undefined}
        aria-label={field.path}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        data-tooltip={isNumeric ? labels.stepHint : undefined}
        onChange={(event) => draft.setText(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
      />
      {parsed?.isValid === false && (
        <span id={errorId} className="hui-caption hui-error">
          {labels.invalidValue[parsed.expected]}
        </span>
      )}
    </>
  );
}

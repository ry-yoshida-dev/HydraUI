import { jsonEquals, parseEntryValue, stepNumber, type EntryValueParseResult, type JsonValue } from "@hydra-ui/core";
import { useState, type KeyboardEvent, type ReactElement } from "react";

import { formatEntryText } from "@/domain/entries/formatEntryText.js";
import type { EntryTextInputProps } from "./EntryTextInputProps.js";

const INTERPOLATION: RegExp = /\$\{/;

/**
 * Text box for a number or a string. The value typed is passed on, and so saved, when Enter is pressed or the box is
 * left, so half-typed text never reaches the file; invalid text stays marked while typing, and Escape or leaving the box
 * shows the value again. The arrow keys step numbers at once, ten times further with Shift. Nothing limits the range:
 * the file states none.
 *
 * @returns The text box.
 */
export function EntryTextInput({ id, type, value, label, onChange, labels }: EntryTextInputProps): ReactElement {
  const [text, setText] = useState<string>(() => formatEntryText(value, type));
  const [shown, setShown] = useState<JsonValue>(value);
  const parsed: EntryValueParseResult = parseEntryValue(text, type);
  if (!jsonEquals(shown, value)) {
    // The value changed from outside, as when reset: show it unless the text already says it.
    setShown(value);
    if (!parsed.isValid || !jsonEquals(parsed.value, value)) {
      setText(formatEntryText(value, type));
    }
  }
  const isNumeric: boolean = type !== "string";
  const isInvalid: boolean = !parsed.isValid;

  const commit = (): void => {
    if (!parsed.isValid) {
      setText(formatEntryText(value, type));
    } else if (!jsonEquals(parsed.value, value)) {
      setShown(parsed.value);
      onChange(parsed.value);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      setText(formatEntryText(value, type));
    } else if (isNumeric && typeof value === "number" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const next: number = stepNumber(value, event.key === "ArrowUp" ? 1 : -1, type === "integer" ? "integer" : "float", event.shiftKey);
      setText(formatEntryText(next, type));
      setShown(next);
      onChange(next);
    }
  };

  return (
    <input
      id={id}
      type="text"
      className={[
        "hui-entry-input",
        isNumeric ? "hui-numeric" : "",
        typeof value === "string" && INTERPOLATION.test(value) ? "hui-interpolation" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      inputMode={type === "integer" ? "numeric" : type === "float" ? "decimal" : undefined}
      spellCheck={false}
      autoComplete="off"
      value={text}
      aria-label={label}
      aria-invalid={isInvalid}
      data-has-typed-text={text === formatEntryText(value, type) ? undefined : true}
      data-tooltip={isInvalid ? labels.invalidValue[type] : isNumeric ? labels.stepHint : undefined}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={onKeyDown}
      onBlur={commit}
    />
  );
}

import { isInterpolation, jsonEquals, stepNumber, type JsonValue, type WritableEntryType } from "@hydra-ui/core";
import { useState, type KeyboardEvent, type ReactElement } from "react";

import { entryTextOf } from "@/domain/entries/entryTextOf.js";
import type { EntryTextReading } from "@/domain/entries/EntryTextReading.js";
import { freeEntryTypeOf } from "@/domain/entries/freeEntryTypeOf.js";
import { readEntryText } from "@/domain/entries/readEntryText.js";
import type { EntryTextInputProps } from "./EntryTextInputProps.js";

interface Shown {
  readonly type: WritableEntryType;
  readonly value: JsonValue;
}

/**
 * Text box for a number, a string, or a key holding no value. The value typed is passed on, and so saved, when Enter is
 * pressed or the box is left, so half-typed text never reaches the file; invalid text stays marked while typing, and
 * Escape or leaving the box shows the value again. A key holding null or `???` shows an empty box asking for a value,
 * and the text typed into it takes the type it reads as, which is reported as it is typed. Emptying a number makes it
 * null; emptying a string leaves an empty string. The arrow keys step numbers at once from the number typed, ten times
 * further with Shift. Nothing limits the range: the file states none. Infinite and not-a-number floats are written as
 * YAML writes them, such as `.inf`, and are not stepped.
 *
 * @returns The text box.
 */
export function EntryTextInput({
  id,
  type,
  value,
  hasNoValue,
  isRequired,
  label,
  onChange,
  onTypeGuess,
  labels,
}: EntryTextInputProps): ReactElement {
  const shownText: string = entryTextOf(value, type);
  const [text, setText] = useState<string>(shownText);
  const [shown, setShown] = useState<Shown>({ type, value });
  const reading: EntryTextReading = readEntryText(text, type, hasNoValue);
  if (shown.type !== type || !jsonEquals(shown.value, value)) {
    // The value changed from outside, as when reset: show it unless the text already says it.
    setShown({ type, value });
    if (reading.kind !== "value" || reading.type !== type || !jsonEquals(reading.value, value)) {
      setText(shownText);
    }
  }
  const isNumeric: boolean = !hasNoValue && (type === "integer" || type === "float");
  const textType: WritableEntryType = hasNoValue ? freeEntryTypeOf(text) : type;
  const isInvalid: boolean = reading.kind === "invalid";
  // Stepping goes on from the number typed, else from the value; infinite and not-a-number floats do not step.
  const stepFrom: number | undefined =
    reading.kind === "value" && typeof reading.value === "number" ? reading.value : typeof value === "number" ? value : undefined;

  const reset = (): void => {
    setText(shownText);
    onTypeGuess(undefined);
  };
  const commit = (): void => {
    if (reading.kind !== "value") {
      reset();
      return;
    }
    if (reading.type !== type || !jsonEquals(reading.value, value)) {
      setShown({ type: reading.type, value: reading.value });
      onChange(reading.type, reading.value);
    }
    onTypeGuess(undefined);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      reset();
    } else if (isNumeric && stepFrom !== undefined && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const stepType: "integer" | "float" = type === "integer" ? "integer" : "float";
      const next: number = stepNumber(stepFrom, event.key === "ArrowUp" ? 1 : -1, stepType, event.shiftKey);
      setText(entryTextOf(next, stepType));
      setShown({ type: stepType, value: next });
      onChange(stepType, next);
    }
  };

  return (
    <input
      id={id}
      type="text"
      className={[
        "hui-entry-input",
        textType === "integer" || textType === "float" ? "hui-numeric" : "",
        isInterpolation(text) ? "hui-interpolation" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      inputMode={isNumeric ? (type === "integer" ? "numeric" : "decimal") : undefined}
      spellCheck={false}
      autoComplete="off"
      value={text}
      placeholder={hasNoValue ? labels.enterValue : undefined}
      aria-label={label}
      aria-invalid={isInvalid}
      aria-required={isRequired ? true : undefined}
      data-required={isRequired ? true : undefined}
      data-has-typed-text={text === shownText ? undefined : true}
      data-tooltip={isInvalid ? labels.invalidValue[type] : isNumeric ? labels.stepHint : undefined}
      onChange={(event) => {
        setText(event.target.value);
        if (hasNoValue) {
          onTypeGuess(event.target.value.trim() === "" ? undefined : freeEntryTypeOf(event.target.value));
        }
      }}
      onKeyDown={onKeyDown}
      onBlur={commit}
    />
  );
}

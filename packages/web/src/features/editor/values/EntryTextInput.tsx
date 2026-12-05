import { isInterpolation, jsonEquals, type JsonValue, type WritableEntryType } from "@hydra-ui/core";
import { useState, type KeyboardEvent, type ReactElement } from "react";

import type { EntryStep } from "@/domain/entries/EntryStep.js";
import { entryStepOf } from "@/domain/entries/entryStepOf.js";
import type { EntryTextCommit } from "@/domain/entries/EntryTextCommit.js";
import { entryTextCommitOf } from "@/domain/entries/entryTextCommitOf.js";
import { entryTextOf } from "@/domain/entries/entryTextOf.js";
import type { EntryTextReading } from "@/domain/entries/EntryTextReading.js";
import { freeEntryTypeOf } from "@/domain/entries/freeEntryTypeOf.js";
import { readEntryText } from "@/domain/entries/readEntryText.js";
import type { EntryTextInputProps } from "./EntryTextInputProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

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
}: EntryTextInputProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const shownText: string = entryTextOf(value, type);
  const [text, setText] = useState<string>(shownText);
  const [shown, setShown] = useState<Shown>({ type, value });
  const reading: EntryTextReading = readEntryText(text, type, hasNoValue);
  const commitment: EntryTextCommit = entryTextCommitOf(reading, type, value);
  if (shown.type !== type || !jsonEquals(shown.value, value)) {
    // The value changed from outside, as when reset: show it unless the text already says it.
    setShown({ type, value });
    if (commitment.kind !== "kept") {
      setText(shownText);
    }
  }
  const numericType: "integer" | "float" | undefined = hasNoValue || (type !== "integer" && type !== "float") ? undefined : type;
  const textType: WritableEntryType = hasNoValue ? freeEntryTypeOf(text) : type;
  const isInvalid: boolean = reading.kind === "invalid";

  const reset = (): void => {
    setText(shownText);
    onTypeGuess(undefined);
  };
  const commit = (): void => {
    switch (commitment.kind) {
      case "reset":
        reset();
        return;
      case "kept":
        break;
      case "changed":
        setShown({ type: commitment.type, value: commitment.value });
        onChange(commitment.type, commitment.value);
        break;
      default: {
        const unreachable: never = commitment;
        throw new TypeError(`Unknown commit: ${JSON.stringify(unreachable)}`);
      }
    }
    onTypeGuess(undefined);
  };
  const step = (direction: 1 | -1, isLarge: boolean): boolean => {
    const next: EntryStep | undefined =
      numericType === undefined ? undefined : entryStepOf(reading, value, numericType, direction, isLarge);
    if (next === undefined) {
      return false;
    }
    setText(next.text);
    setShown({ type: next.type, value: next.value });
    onChange(next.type, next.value);
    return true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      reset();
    } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && step(event.key === "ArrowUp" ? 1 : -1, event.shiftKey)) {
      event.preventDefault();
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
      inputMode={numericType === undefined ? undefined : numericType === "integer" ? "numeric" : "decimal"}
      spellCheck={false}
      autoComplete="off"
      value={text}
      placeholder={hasNoValue ? labels.enterValue : undefined}
      aria-label={label}
      aria-invalid={isInvalid}
      aria-required={isRequired ? true : undefined}
      data-required={isRequired ? true : undefined}
      data-has-typed-text={text === shownText ? undefined : true}
      data-tooltip={isInvalid ? labels.invalidValue[type] : numericType === undefined ? undefined : labels.stepHint}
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

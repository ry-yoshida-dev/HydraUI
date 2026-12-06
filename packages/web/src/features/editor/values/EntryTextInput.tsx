import { isInterpolation, jsonEquals, type JsonValue, type WritableEntryType } from "@hydra-ui/core";
import { useId, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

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
 * Text box for a number, a string, or a key holding no value. The value is passed on only when Enter is pressed or the
 * box is left, so half-typed text never reaches the file; Escape shows the value again. Text typed for a key holding
 * null or `???` takes the type it reads as, reported while typing. The arrow keys step numbers, ten times further with
 * Shift; the number shown is passed on once the key is released, so that holding it saves, and is undone, once.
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
  const reasonId: string = useId();
  // Whether the number shown was stepped to with the arrow keys and not passed on yet.
  const hasStepped = useRef<boolean>(false);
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
    hasStepped.current = false;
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
    hasStepped.current = true;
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
  const onKeyUp = (event: KeyboardEvent<HTMLInputElement>): void => {
    if ((event.key === "ArrowUp" || event.key === "ArrowDown") && hasStepped.current) {
      commit();
    }
  };

  return (
    <>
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
        aria-errormessage={isInvalid ? reasonId : undefined}
        aria-describedby={isInvalid ? reasonId : undefined}
        aria-required={isRequired ? true : undefined}
        data-required={isRequired ? true : undefined}
        // Undo and redo are the panel's while the box shows the value as saved, and the box's own once text is typed.
        data-keeps-undo={text !== shownText}
        data-tooltip={isInvalid ? labels.invalidValue[type] : numericType === undefined ? undefined : labels.stepHint}
        onChange={(event) => {
          setText(event.target.value);
          if (hasNoValue) {
            onTypeGuess(event.target.value.trim() === "" ? undefined : freeEntryTypeOf(event.target.value));
          }
        }}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={commit}
      />
      {isInvalid ? (
        <span id={reasonId} className="hui-visually-hidden">
          {labels.invalidValue[type]}
        </span>
      ) : null}
    </>
  );
}

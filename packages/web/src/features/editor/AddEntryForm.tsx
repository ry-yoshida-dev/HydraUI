import {
  checkNewKey,
  fitsEntryType,
  inferEntryType,
  parseEntryValue,
  WRITABLE_ENTRY_TYPES,
  type EntryValueParseResult,
  type NewKeyProblem,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useId, useState, type KeyboardEvent, type ReactElement, type SyntheticEvent } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { AddEntryFormProps } from "./AddEntryFormProps.js";

type NewEntryType = WritableEntryType | "mapping";

const TYPES: readonly NewEntryType[] = [...WRITABLE_ENTRY_TYPES, "mapping"];

/**
 * The last row of a level: a button that opens, in its place, fields for the key, value and type of a new key. The type
 * follows what the value reads as; another type the value can be kept as may be chosen instead, and types it cannot be
 * kept as are shown but cannot be chosen. The new key goes at the end of the level; a nested key starts
 * empty and takes keys once opened.
 *
 * @returns The button or the fields.
 */
export function AddEntryForm({ isOpen, siblings, onOpen, onClose, onAdd, labels }: AddEntryFormProps): ReactElement {
  const id: string = useId();
  const [key, setKey] = useState<string>("");
  const [chosenType, setChosenType] = useState<NewEntryType | undefined>(undefined);
  const [valueText, setValueText] = useState<string>("");
  const [problem, setProblem] = useState<string | undefined>(undefined);

  if (!isOpen) {
    return (
      <button type="button" className="hui-add-line" onClick={onOpen}>
        <Icon name="plus" />
        {labels.addEntry}
      </button>
    );
  }

  const fits = (candidate: NewEntryType): boolean =>
    candidate === "mapping" ? valueText.trim() === "" : fitsEntryType(valueText, candidate);
  const type: NewEntryType = chosenType !== undefined && fits(chosenType) ? chosenType : inferEntryType(valueText);
  const close = (): void => {
    setKey("");
    setValueText("");
    setChosenType(undefined);
    setProblem(undefined);
    onClose();
  };
  const submit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const keyProblem: NewKeyProblem | undefined = checkNewKey(key, siblings);
    if (keyProblem !== undefined) {
      setProblem(labels.keyProblems[keyProblem]);
      return;
    }
    if (type === "mapping") {
      onAdd({ kind: "mapping", key, comment: null, entries: [] });
    } else {
      const parsed: EntryValueParseResult = parseEntryValue(valueText, type);
      if (!parsed.isValid) {
        setProblem(labels.invalidValue[type]);
        return;
      }
      onAdd({ kind: "value", key, type, value: parsed.value, comment: null });
    }
    close();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>): void => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  };

  return (
    <form className="hui-add-form" aria-label={labels.addEntry} onSubmit={submit} onKeyDown={onKeyDown}>
      <label className="hui-add-label" htmlFor={`${id}-key`}>
        {labels.newKey}
      </label>
      <input
        id={`${id}-key`}
        type="text"
        className="hui-entry-input"
        placeholder="new_key"
        spellCheck={false}
        autoComplete="off"
        autoFocus
        value={key}
        aria-invalid={problem !== undefined}
        onChange={(event) => {
          setKey(event.target.value);
          setProblem(undefined);
        }}
      />
      <label className="hui-add-label" htmlFor={`${id}-value`}>
        {labels.newValue}
      </label>
      <input
        id={`${id}-value`}
        type="text"
        className="hui-entry-input"
        placeholder={labels.valuePlaceholders[type]}
        spellCheck={false}
        autoComplete="off"
        value={valueText}
        onChange={(event) => {
          setValueText(event.target.value);
          setProblem(undefined);
        }}
      />
      <label className="hui-add-label" htmlFor={`${id}-type`}>
        {labels.newType}
      </label>
      <span className="hui-select-wrap">
        <select
          id={`${id}-type`}
          className="hui-entry-select"
          value={type}
          onChange={(event) => {
            const chosen: NewEntryType | undefined = TYPES.find((candidate: NewEntryType) => candidate === event.target.value);
            setChosenType(chosen ?? "string");
            setProblem(undefined);
          }}
        >
          {TYPES.map((candidate: NewEntryType) => (
            <option key={candidate} value={candidate} disabled={!fits(candidate)}>
              {labels.typeNames[candidate]}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" />
      </span>
      {problem === undefined ? null : (
        <p className="hui-add-problem" role="alert">
          {problem}
        </p>
      )}
      <div className="hui-add-actions">
        <button type="button" className="hui-button" onClick={close}>
          <Icon name="close" />
          {labels.cancel}
        </button>
        <button type="submit" className="hui-button hui-primary">
          <Icon name="plus" />
          {labels.add}
        </button>
      </div>
    </form>
  );
}

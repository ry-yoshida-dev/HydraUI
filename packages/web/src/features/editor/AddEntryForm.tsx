import {
  checkNewKey,
  checkReferenceKey,
  fitsEntryType,
  inferEntryType,
  parseEntryValue,
  WRITABLE_ENTRY_TYPES,
  type EntryValueParseResult,
  type NewKeyProblem,
  type ReferenceDestination,
  type ReferenceFolder,
  type ReferenceKeyProblem,
  type WritableEntryType,
} from "@hydra-ui/core";
import { useId, useState, type KeyboardEvent, type ReactElement, type SyntheticEvent } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import type { AddEntryFormProps } from "./AddEntryFormProps.js";

type NewEntryType = WritableEntryType | "mapping";

/** Whether the new key is written in this file or taken from a file of a folder. */
type AddKind = "new" | "reference";

type DestinationKind = ReferenceDestination["kind"];

const DESTINATION_KINDS: readonly DestinationKind[] = ["key", "here", "global"];

const TYPES: readonly NewEntryType[] = [...WRITABLE_ENTRY_TYPES, "mapping"];

/**
 * The last row of a level: a button that opens, in its place, a form adding a key, either new or a reference.
 *
 * A new key takes a key, a value and a type. The type follows what the value reads as; another type the value can be
 * kept as may be chosen instead, and types it cannot be kept as are shown but cannot be chosen. The new key goes at the
 * end of the level; a nested key starts empty and takes keys once opened.
 *
 * A reference takes a folder next to the file, a file in it, and where its config is written: under a key, the folder's
 * name unless another is typed, or with no key, straight into this file or at the top of the whole config. The key
 * stays in place, disabled, while no key is chosen. The config the reference would give is shown below the choices.
 * References are added at the top of a file only.
 *
 * Where keys cannot be added, the button stays in its place, greyed out, saying why.
 *
 * @returns The button or the fields.
 */
export function AddEntryForm({
  isOpen,
  siblings,
  onOpen,
  onClose,
  onAdd,
  referenceFolders,
  referenceNames,
  fileName,
  onAddReference,
  referenceResult,
  disabledReason,
  labels,
}: AddEntryFormProps): ReactElement {
  const id: string = useId();
  const [kind, setKind] = useState<AddKind>("new");
  const [key, setKey] = useState<string>("");
  const [chosenType, setChosenType] = useState<NewEntryType | undefined>(undefined);
  const [valueText, setValueText] = useState<string>("");
  const [chosenFolder, setChosenFolder] = useState<string | undefined>(undefined);
  const [chosenOption, setChosenOption] = useState<string | undefined>(undefined);
  // The key of a new reference follows the folder until one is typed.
  const [referenceKey, setReferenceKey] = useState<string | undefined>(undefined);
  const [destinationKind, setDestinationKind] = useState<DestinationKind>("key");
  const [problem, setProblem] = useState<string | undefined>(undefined);

  if (!isOpen) {
    return (
      <button
        type="button"
        className="hui-add-line"
        // aria-disabled rather than disabled, so the button still shows its tooltip saying why.
        aria-disabled={disabledReason === undefined ? undefined : true}
        data-tooltip={disabledReason}
        onClick={disabledReason === undefined ? onOpen : undefined}
      >
        <Icon name="plus" />
        {labels.addEntry}
      </button>
    );
  }

  const fits = (candidate: NewEntryType): boolean =>
    candidate === "mapping" ? valueText.trim() === "" : fitsEntryType(valueText, candidate);
  const type: NewEntryType = chosenType !== undefined && fits(chosenType) ? chosenType : inferEntryType(valueText);
  const close = (): void => {
    setKind("new");
    setKey("");
    setValueText("");
    setChosenType(undefined);
    setChosenFolder(undefined);
    setChosenOption(undefined);
    setReferenceKey(undefined);
    setDestinationKind("key");
    setProblem(undefined);
    onClose();
  };
  const isReference: boolean = kind === "reference" && referenceFolders !== undefined;
  const folders: readonly ReferenceFolder[] = referenceFolders ?? [];
  const folder: ReferenceFolder | undefined = folders.find((candidate: ReferenceFolder) => candidate.name === chosenFolder) ?? folders[0];
  const option: string | undefined =
    chosenOption !== undefined && folder?.options.includes(chosenOption) === true ? chosenOption : folder?.options[0];
  const keyText: string = referenceKey ?? folder?.name ?? "";
  const destination: ReferenceDestination = destinationKind === "key" ? { kind: "key", key: keyText } : { kind: destinationKind };
  const referenceKeyProblem: ReferenceKeyProblem | undefined =
    isReference && destinationKind === "key" ? checkReferenceKey(keyText, referenceNames) : undefined;
  const canAddReference: boolean = folder !== undefined && option !== undefined && referenceKeyProblem === undefined;
  const submit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isReference) {
      if (folder !== undefined && option !== undefined && referenceKeyProblem === undefined) {
        finish(onAddReference(folder.name, option, destination));
      }
      return;
    }
    const keyProblem: NewKeyProblem | undefined = checkNewKey(key, siblings);
    if (keyProblem !== undefined) {
      setProblem(labels.keyProblems[keyProblem]);
      return;
    }
    if (type === "mapping") {
      finish(onAdd({ kind: "mapping", key, comment: null, entries: [] }));
    } else {
      const parsed: EntryValueParseResult = parseEntryValue(valueText, type);
      if (!parsed.isValid) {
        setProblem(labels.invalidValue[type]);
        return;
      }
      finish(onAdd({ kind: "value", key, type, value: parsed.value, comment: null }));
    }
  };
  // A key the file refuses keeps the form open with the reason.
  const finish = (refusal: string | undefined): void => {
    if (refusal === undefined) {
      close();
    } else {
      setProblem(labels.changeRefused(refusal));
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>): void => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  };

  return (
    <form className="hui-add-form" aria-label={labels.addEntry} onSubmit={submit} onKeyDown={onKeyDown}>
      <div className="hui-add-kind">
        <SegmentedControl
          label={labels.addKind}
          value={isReference ? "reference" : "new"}
          onChange={(value: string) => {
            setKind(value === "reference" ? "reference" : "new");
            setProblem(undefined);
          }}
          options={[
            { value: "new", content: labels.addKindNew, label: labels.addKindNew },
            {
              value: "reference",
              content: labels.addKindReference,
              label: labels.addKindReference,
              tooltip: referenceFolders === undefined ? labels.referenceOnlyAtTop : undefined,
              isDisabled: referenceFolders === undefined,
            },
          ]}
        />
      </div>
      {isReference ? referenceFields() : newKeyFields()}
      {referenceKeyProblem === undefined ? null : (
        <p className="hui-add-problem" role="alert">
          {labels.referenceKeyProblems[referenceKeyProblem]}
        </p>
      )}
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
        <button type="submit" className="hui-button hui-primary" disabled={isReference && !canAddReference}>
          <Icon name="plus" />
          {labels.add}
        </button>
      </div>
    </form>
  );

  function referenceFields(): ReactElement {
    if (folder === undefined) {
      return <p className="hui-add-note">{labels.noReferenceFolders}</p>;
    }
    return (
      <>
        <label className="hui-add-label" htmlFor={`${id}-folder`}>
          {labels.referenceFolder}
        </label>
        <span className="hui-select-wrap">
          <select
            id={`${id}-folder`}
            className="hui-entry-select"
            value={folder.name}
            onChange={(event) => {
              setChosenFolder(event.target.value);
              setChosenOption(undefined);
              setReferenceKey(undefined);
              setProblem(undefined);
            }}
          >
            {folders.map((candidate: ReferenceFolder) => (
              <option key={candidate.name} value={candidate.name}>
                {`${candidate.name}/`}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" />
        </span>
        <label className="hui-add-label" htmlFor={`${id}-file`}>
          {labels.referenceFile}
        </label>
        <span className="hui-select-wrap">
          <select id={`${id}-file`} className="hui-entry-select" value={option} onChange={(event) => setChosenOption(event.target.value)}>
            {folder.options.map((candidate: string) => (
              <option key={candidate} value={candidate}>
                {`${candidate}.yaml`}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" />
        </span>
        <label className="hui-add-label" htmlFor={`${id}-reference-key`}>
          {labels.newKey}
        </label>
        <input
          id={`${id}-reference-key`}
          type="text"
          className="hui-entry-input hui-add-reference-key"
          spellCheck={false}
          autoComplete="off"
          value={keyText}
          disabled={destinationKind !== "key"}
          aria-invalid={referenceKeyProblem !== undefined}
          onChange={(event) => {
            setReferenceKey(event.target.value);
            setProblem(undefined);
          }}
        />
        <fieldset className="hui-add-choices">
          <legend className="hui-visually-hidden">{labels.referenceDestination}</legend>
          {DESTINATION_KINDS.map((kind: DestinationKind) => (
            <label key={kind} className="hui-add-choice">
              <input
                type="radio"
                name={`${id}-destination`}
                value={kind}
                checked={destinationKind === kind}
                onChange={() => {
                  setDestinationKind(kind);
                  setProblem(undefined);
                }}
              />
              {destinationLabel(kind)}
            </label>
          ))}
        </fieldset>
        {option === undefined ? null : (
          <div className="hui-add-result">{referenceResult(`${folder.path}/${option}.yaml`, destination)}</div>
        )}
      </>
    );
  }

  function destinationLabel(kind: DestinationKind): string {
    switch (kind) {
      case "key":
        return labels.referenceUnderKey(keyText.trim() === "" ? "…" : keyText);
      case "here":
        return labels.referenceHere(fileName);
      case "global":
        return labels.referenceGlobal;
      default: {
        const unreachable: never = kind;
        throw new TypeError(`Unknown destination: ${String(unreachable)}`);
      }
    }
  }

  function newKeyFields(): ReactElement {
    return (
      <>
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
      </>
    );
  }
}

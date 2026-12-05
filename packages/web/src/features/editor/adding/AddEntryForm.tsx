import type { FileDraft, ReferenceFolder } from "@hydra-ui/core";
import { useId, useState, type KeyboardEvent, type ReactElement, type SyntheticEvent } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import type { NewEntryReading } from "@/domain/entries/NewEntryReading.js";
import type { NewEntryType } from "@/domain/entries/NewEntryType.js";
import { newEntryOf } from "@/domain/entries/newEntryOf.js";
import { newEntryTypeOf } from "@/domain/entries/newEntryTypeOf.js";
import type { NewKeyInput } from "@/domain/entries/NewKeyInput.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { ReferenceChoice } from "@/domain/references/ReferenceChoice.js";
import { referenceChoiceOf } from "@/domain/references/referenceChoiceOf.js";
import type { ReferenceInput } from "@/domain/references/ReferenceInput.js";
import { useLabels } from "@/state/useLabels.js";
import type { AddEntryFormProps } from "./AddEntryFormProps.js";
import { NewKeyFields } from "./NewKeyFields.js";
import { ReferenceFields } from "./ReferenceFields.js";

/** Whether the new key is written in this file or taken from a file of a folder. */
type AddKind = "new" | "reference";

const NO_NEW_KEY: NewKeyInput = { key: "", valueText: "", chosenType: undefined };
const NO_REFERENCE: ReferenceInput = { chosenFolder: undefined, chosenOption: undefined, typedKey: undefined, destinationKind: "key" };
const NO_FOLDERS: readonly ReferenceFolder[] = [];

/**
 * Form adding a key at the end of a level, a new key or a reference, shown in place of the button opening it. Its
 * fields start empty each time it opens and are kept while switching between the two. References are added at the top
 * of a file only. A key the file refuses keeps the form open with the reason.
 *
 * @returns The form.
 */
export function AddEntryForm({
  level,
  siblings,
  referenceFolders,
  referenceNames,
  fileName,
  onAdd,
  onClose,
  referenceResult,
}: AddEntryFormProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const id: string = useId();
  const [kind, setKind] = useState<AddKind>("new");
  const [newKey, setNewKey] = useState<NewKeyInput>(NO_NEW_KEY);
  const [reference, setReference] = useState<ReferenceInput>(NO_REFERENCE);
  const [problem, setProblem] = useState<string | undefined>(undefined);

  const isReference: boolean = kind === "reference" && referenceFolders !== undefined;
  const folders: readonly ReferenceFolder[] = referenceFolders ?? NO_FOLDERS;
  const type: NewEntryType = newEntryTypeOf(newKey);
  const choice: ReferenceChoice = referenceChoiceOf(folders, reference, referenceNames);
  const finish = (refusal: string | undefined): void => {
    if (refusal === undefined) {
      onClose();
    } else {
      setProblem(labels.changeRefused(refusal));
    }
  };
  const submit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isReference) {
      const { folder, option, destination } = choice;
      if (choice.canAdd && folder !== undefined && option !== undefined) {
        finish(onAdd((latest: FileDraft) => latest.withReference(folder.name, option, destination)));
      }
      return;
    }
    const reading: NewEntryReading = newEntryOf(newKey, type, siblings);
    switch (reading.kind) {
      case "entry":
        finish(onAdd((latest: FileDraft) => latest.withAdded(level, reading.entry)));
        break;
      case "keyProblem":
        setProblem(labels.keyProblems[reading.problem]);
        break;
      case "invalidValue":
        setProblem(labels.invalidValue[reading.type]);
        break;
      default: {
        const unreachable: never = reading;
        throw new TypeError(`Unknown new key: ${JSON.stringify(unreachable)}`);
      }
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>): void => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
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
      {isReference ? (
        <ReferenceFields
          id={id}
          folders={folders}
          input={reference}
          choice={choice}
          fileName={fileName}
          onChange={(change: Partial<ReferenceInput>) => {
            setReference((previous: ReferenceInput) => ({ ...previous, ...change }));
            setProblem(undefined);
          }}
          onChooseOption={(option: string) => setReference((previous: ReferenceInput) => ({ ...previous, chosenOption: option }))}
          referenceResult={referenceResult}
        />
      ) : (
        <NewKeyFields
          id={id}
          input={newKey}
          type={type}
          isInvalid={problem !== undefined}
          onChange={(change: Partial<NewKeyInput>) => {
            setNewKey((previous: NewKeyInput) => ({ ...previous, ...change }));
            setProblem(undefined);
          }}
        />
      )}
      {!isReference || choice.keyProblem === undefined ? null : (
        <p className="hui-add-problem" role="alert">
          {labels.referenceKeyProblems[choice.keyProblem]}
        </p>
      )}
      {problem === undefined ? null : (
        <p className="hui-add-problem" role="alert">
          {problem}
        </p>
      )}
      <div className="hui-add-actions">
        <button type="button" className="hui-button" onClick={onClose}>
          <Icon name="close" />
          {labels.cancel}
        </button>
        <button type="submit" className="hui-button hui-primary" disabled={isReference && !choice.canAdd}>
          <Icon name="plus" />
          {labels.add}
        </button>
      </div>
    </form>
  );
}

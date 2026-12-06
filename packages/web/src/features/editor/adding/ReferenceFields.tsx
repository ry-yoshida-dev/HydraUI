import { optionFileNameOf, optionFilePathOf, type ReferenceFolder } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { Select } from "@/components/Select.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { DESTINATION_KINDS, type DestinationKind } from "@/domain/references/DestinationKind.js";
import { useLabels } from "@/state/useLabels.js";
import type { ReferenceFieldsProps } from "./ReferenceFieldsProps.js";

/**
 * Fields of a new reference: a folder next to the file, a file in it, and where its config is written: under a key,
 * the folder's name unless another is typed, or with no key, straight into this file or at the top of the whole config.
 * The key stays in place, disabled, while no key is chosen. The config the reference would give is shown below.
 *
 * @returns The fields, or a note where there is no folder to refer to.
 */
export function ReferenceFields({
  id,
  folders,
  input,
  choice,
  fileName,
  onChange,
  onChooseOption,
  referenceResult,
}: ReferenceFieldsProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const { folder, option } = choice;
  if (folder === undefined) {
    return <p className="hui-add-note">{labels.noReferenceFolders}</p>;
  }
  const destinationLabel = (kind: DestinationKind): string => {
    switch (kind) {
      case "key":
        return labels.referenceUnderKey(choice.key.trim() === "" ? "…" : choice.key);
      case "here":
        return labels.referenceHere(fileName);
      case "global":
        return labels.referenceGlobal;
      default: {
        const unreachable: never = kind;
        throw new TypeError(`Unknown destination: ${String(unreachable)}`);
      }
    }
  };
  return (
    <>
      <label className="hui-add-label" htmlFor={`${id}-folder`}>
        {labels.referenceFolder}
      </label>
      <Select
        id={`${id}-folder`}
        value={folder.name}
        onChange={(value: string) => onChange({ chosenFolder: value, chosenOption: undefined, typedKey: undefined })}
      >
        {folders.map((candidate: ReferenceFolder) => (
          <option key={candidate.name} value={candidate.name}>
            {`${candidate.name}/`}
          </option>
        ))}
      </Select>
      <label className="hui-add-label" htmlFor={`${id}-file`}>
        {labels.referenceFile}
      </label>
      <Select id={`${id}-file`} value={option} onChange={onChooseOption}>
        {folder.options.map((candidate: string) => (
          <option key={candidate} value={candidate}>
            {optionFileNameOf(candidate)}
          </option>
        ))}
      </Select>
      <label className="hui-add-label" htmlFor={`${id}-reference-key`}>
        {labels.newKey}
      </label>
      <input
        id={`${id}-reference-key`}
        type="text"
        className="hui-entry-input hui-add-reference-key"
        spellCheck={false}
        autoComplete="off"
        value={choice.key}
        disabled={input.destinationKind !== "key"}
        aria-invalid={choice.keyProblem !== undefined}
        onChange={(event) => onChange({ typedKey: event.target.value })}
      />
      <fieldset className="hui-add-choices">
        <legend className="hui-visually-hidden">{labels.referenceDestination}</legend>
        {DESTINATION_KINDS.map((candidate: DestinationKind) => (
          <label key={candidate} className="hui-add-choice">
            <input
              type="radio"
              name={`${id}-destination`}
              value={candidate}
              checked={input.destinationKind === candidate}
              onChange={() => onChange({ destinationKind: candidate })}
            />
            {destinationLabel(candidate)}
          </label>
        ))}
      </fieldset>
      {option === undefined ? null : (
        <div className="hui-add-result">{referenceResult(optionFilePathOf(folder.path, option), choice.destination)}</div>
      )}
    </>
  );
}

import type { WritableEntryType } from "@hydra-ui/core";
import { useId, useState, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { EntryCheck } from "./EntryCheck.js";
import { EntryTypeButton } from "@/features/editor/values/EntryTypeButton.js";
import { EntryValueControl } from "@/features/editor/values/EntryValueControl.js";
import { FinalValueMark } from "@/features/editor/values/FinalValueMark.js";
import type { ValueEntryRowProps } from "./ValueEntryRowProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * One key holding a value: a check box to select it for deletion, the key with its comment, the value's type, which
 * changes it, the value's control, and a mark telling what became of the value once the config was composed.
 *
 * @returns The row.
 */
export function ValueEntryRow({
  entry,
  isChecked,
  onCheck,
  checkDisabledReason,
  onChange,
  finalValue,
  onOpenFile,
  query,
  docButton,
}: ValueEntryRowProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const id: string = useId();
  const [guessedType, setGuessedType] = useState<WritableEntryType | undefined>(undefined);
  // Values the form cannot edit are shown as text, with no control for the key's name to label.
  const hasControl: boolean = entry.type !== "other";
  return (
    <div className="hui-entry">
      <EntryCheck label={labels.selectEntry(entry.key)} isChecked={isChecked} onCheck={onCheck} disabledReason={checkDisabledReason} />
      <div className="hui-entry-key">
        {hasControl ? (
          <label htmlFor={id} className="hui-entry-name" data-tooltip={entry.key}>
            <Highlighted text={entry.key} query={query} />
          </label>
        ) : (
          <span className="hui-entry-name" data-tooltip={entry.key}>
            <Highlighted text={entry.key} query={query} />
          </span>
        )}
        {docButton}
        {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
      </div>
      <div className="hui-entry-type">
        <EntryTypeButton entry={entry} guessedType={guessedType} onChangeType={onChange} />
      </div>
      <div className="hui-entry-value">
        <EntryValueControl
          id={id}
          entry={entry}
          isRequired={finalValue?.kind === "missing"}
          onChange={onChange}
          onTypeGuess={setGuessedType}
        />
      </div>
      <div className="hui-entry-mark">
        {finalValue === undefined ? null : <FinalValueMark finalValue={finalValue} entry={entry} onOpenFile={onOpenFile} />}
      </div>
    </div>
  );
}

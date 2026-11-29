import { useId, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { IconButton } from "@/components/IconButton.js";
import { EntryValueControl } from "./EntryValueControl.js";
import type { ValueEntryRowProps } from "./ValueEntryRowProps.js";

/**
 * One key holding a value: a check box to select it for deletion, the key with its comment, the value's control, and a
 * button returning a changed value to the saved one.
 *
 * @returns The row.
 */
export function ValueEntryRow({
  entry,
  state,
  saved,
  isChecked,
  onCheck,
  onChange,
  onReset,
  query,
  labels,
}: ValueEntryRowProps): ReactElement {
  const id: string = useId();
  return (
    <div className="hui-entry" data-state={state}>
      <input
        type="checkbox"
        className="hui-entry-check"
        checked={isChecked}
        aria-label={labels.selectEntry(entry.key)}
        onChange={(event) => onCheck(event.target.checked)}
      />
      <div className="hui-entry-key">
        <label htmlFor={id} className="hui-entry-name" title={entry.key}>
          <Highlighted text={entry.key} query={query} />
        </label>
        {state === "added" ? <span className="hui-entry-badge">{labels.newEntry}</span> : null}
        {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
      </div>
      <div className="hui-entry-value">
        <EntryValueControl id={id} entry={entry} onChange={onChange} labels={labels} />
      </div>
      <div className="hui-entry-action">
        {state === "changed" && saved !== undefined ? (
          <IconButton icon="reset" label={labels.resetEntry(JSON.stringify(saved.value))} onClick={onReset} isSmall />
        ) : null}
      </div>
    </div>
  );
}

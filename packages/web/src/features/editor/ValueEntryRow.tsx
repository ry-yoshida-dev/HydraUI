import { useId, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { EntryValueControl } from "./EntryValueControl.js";
import type { ValueEntryRowProps } from "./ValueEntryRowProps.js";

/**
 * One key holding a value: a check box to select it for deletion where keys can be deleted, the key with its comment, and the value's control.
 *
 * @returns The row.
 */
export function ValueEntryRow({ entry, isChecked, onCheck, onChange, query, docButton, labels }: ValueEntryRowProps): ReactElement {
  const id: string = useId();
  return (
    <div className="hui-entry">
      {onCheck === undefined ? (
        <span />
      ) : (
        <input
          type="checkbox"
          className="hui-entry-check"
          checked={isChecked}
          aria-label={labels.selectEntry(entry.key)}
          onChange={(event) => onCheck(event.target.checked)}
        />
      )}
      <div className="hui-entry-key">
        <label htmlFor={id} className="hui-entry-name" title={entry.key}>
          <Highlighted text={entry.key} query={query} />
        </label>
        {docButton}
        {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
      </div>
      <div className="hui-entry-value">
        <EntryValueControl id={id} entry={entry} onChange={onChange} labels={labels} />
      </div>
    </div>
  );
}

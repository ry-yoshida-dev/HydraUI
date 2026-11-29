import { useId, type ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { EntryValueControl } from "./EntryValueControl.js";
import type { ValueEntryRowProps } from "./ValueEntryRowProps.js";

/**
 * One key holding a value: a check box to select it for deletion, the key with its comment, and the value's control.
 *
 * @returns The row.
 */
export function ValueEntryRow({
  entry,
  isChecked,
  onCheck,
  onChange,
  query,
  labels,
}: ValueEntryRowProps): ReactElement {
  const id: string = useId();
  return (
    <div className="hui-entry">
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
        {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
      </div>
      <div className="hui-entry-value">
        <EntryValueControl id={id} entry={entry} onChange={onChange} labels={labels} />
      </div>
    </div>
  );
}

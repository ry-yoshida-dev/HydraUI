import type { ReactElement } from "react";

import { Highlighted } from "@/components/Highlighted.js";
import { Icon } from "@/components/icons/Icon.js";
import type { MappingEntryRowProps } from "./MappingEntryRowProps.js";

/**
 * One key holding keys: a check box to select it for deletion, and a button opening it that tells how many keys it
 * holds.
 *
 * @returns The row.
 */
export function MappingEntryRow({
  entry,
  isChecked,
  onCheck,
  onOpen,
  query,
  labels,
}: MappingEntryRowProps): ReactElement {
  return (
    <div className="hui-entry hui-mapping-entry">
      <input
        type="checkbox"
        className="hui-entry-check"
        checked={isChecked}
        aria-label={labels.selectEntry(entry.key)}
        onChange={(event) => onCheck(event.target.checked)}
      />
      <button type="button" className="hui-mapping-open" aria-label={labels.openMapping(entry.key)} onClick={onOpen}>
        <span className="hui-entry-key">
          <span className="hui-entry-name">
            <Highlighted text={entry.key} query={query} />
          </span>
          {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
        </span>
        <span className="hui-mapping-meta">
          <span>{labels.entryCount(entry.entries.length)}</span>
        </span>
        <span className="hui-mapping-chevron">
          <Icon name="chevronRight" />
        </span>
      </button>
    </div>
  );
}

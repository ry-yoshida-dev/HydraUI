import type { ReactElement } from "react";

import { Icon } from "../icons/Icon.js";
import type { MappingEntryRowProps } from "./MappingEntryRowProps.js";

/**
 * One key holding keys: a check box to select it for deletion, and a button opening it that tells how many keys it
 * holds and how many of them changed.
 *
 * @returns The row.
 */
export function MappingEntryRow({ entry, isAdded, changeCount, isChecked, onCheck, onOpen, labels }: MappingEntryRowProps): ReactElement {
  return (
    <div className="hui-entry hui-mapping-entry" data-state={isAdded ? "added" : changeCount > 0 ? "changed" : "original"}>
      <input
        type="checkbox"
        className="hui-entry-check"
        checked={isChecked}
        aria-label={labels.selectEntry(entry.key)}
        onChange={(event) => onCheck(event.target.checked)}
      />
      <button type="button" className="hui-mapping-open" aria-label={labels.openMapping(entry.key)} onClick={onOpen}>
        <span className="hui-entry-key">
          <span className="hui-entry-name">{entry.key}</span>
          {entry.comment === null ? null : <span className="hui-entry-comment">{entry.comment}</span>}
        </span>
        <span className="hui-mapping-meta">
          {isAdded ? <span className="hui-entry-badge">{labels.newEntry}</span> : null}
          {!isAdded && changeCount > 0 ? <span className="hui-change-badge">{labels.changesInside(changeCount)}</span> : null}
          <span>{labels.entryCount(entry.entries.length)}</span>
        </span>
        <span className="hui-mapping-chevron">
          <Icon name="chevronRight" />
        </span>
      </button>
    </div>
  );
}

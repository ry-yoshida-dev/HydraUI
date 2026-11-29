import { useMemo, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { diffLines } from "@/domain/files/diffLines.js";
import type { LineChange } from "@/domain/files/LineChange.js";
import type { OutsideChangeNoticeProps } from "./OutsideChangeNoticeProps.js";

const SHOWN_LINES: number = 6;

/**
 * Notice that the file shown was changed somewhere else. With unsaved edits, the lines that changed are listed so the
 * edits can be weighed against them before loading the latest content.
 *
 * @returns The notice.
 */
export function OutsideChangeNotice({ change, shownText, hasDraft, onLoad, labels }: OutsideChangeNoticeProps): ReactElement {
  const lines: readonly LineChange[] = useMemo(
    () => (change.kind === "changed" && hasDraft ? diffLines(shownText, change.content.text) : []),
    [change, hasDraft, shownText],
  );
  if (change.kind === "removed") {
    return (
      <div className="hui-notice" data-tone="warning" role="alert">
        <span className="hui-notice-message">
          <Icon name="warning" />
          {labels.removedElsewhere}
        </span>
      </div>
    );
  }
  return (
    <div className="hui-notice" data-tone="warning" role="alert">
      <span className="hui-notice-message">
        <Icon name="warning" />
        {hasDraft ? labels.changedElsewhereWithDraft : labels.changedElsewhere}
      </span>
      {lines.length === 0 ? null : (
        <div className="hui-diff" aria-label={labels.changedElsewhere}>
          {lines.slice(0, SHOWN_LINES).map((line: LineChange) => (
            <div key={`${line.kind}:${line.line}`} className="hui-diff-line" data-kind={line.kind}>
              <span className="hui-diff-sign" aria-hidden="true">
                {line.kind === "removed" ? "-" : "+"}
              </span>
              {line.text}
            </div>
          ))}
          {lines.length > SHOWN_LINES ? <div className="hui-diff-more">{labels.moreChangedLines(lines.length - SHOWN_LINES)}</div> : null}
        </div>
      )}
      <span>
        <button type="button" className="hui-button" onClick={onLoad}>
          <Icon name="reload" />
          {hasDraft ? labels.loadLatestDiscardingDraft : labels.readAgain}
        </button>
      </span>
    </div>
  );
}

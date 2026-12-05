import { useMemo, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { Notice } from "@/components/Notice.js";
import { diffLines } from "@/domain/files/diffLines.js";
import type { LineChange } from "@/domain/files/LineChange.js";
import type { OutsideChangeNoticeProps } from "./OutsideChangeNoticeProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

const SHOWN_LINES: number = 6;

/**
 * Notice that the file shown was changed somewhere else. With unsaved edits, the lines that changed are listed so the
 * edits can be weighed against them before loading the latest content.
 *
 * @returns The notice.
 */
export function OutsideChangeNotice({ change, shownText, hasDraft, onLoad }: OutsideChangeNoticeProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const lines: readonly LineChange[] = useMemo(
    () => (change.kind === "changed" && hasDraft ? diffLines(shownText, change.content.text) : []),
    [change, hasDraft, shownText],
  );
  switch (change.kind) {
    case "removed":
      return <Notice tone="warning" message={labels.removedElsewhere} />;
    case "changed":
      return (
        <Notice
          tone="warning"
          message={hasDraft ? labels.changedElsewhereWithDraft : labels.changedElsewhere}
          details={
            lines.length === 0 ? null : (
              <div className="hui-diff" role="group" aria-label={labels.changedElsewhere}>
                {lines.slice(0, SHOWN_LINES).map((line: LineChange) => (
                  <div key={`${line.kind}:${line.line}`} className="hui-diff-line" data-kind={line.kind}>
                    <span className="hui-diff-sign" aria-hidden="true">
                      {line.kind === "removed" ? "-" : "+"}
                    </span>
                    {line.text}
                  </div>
                ))}
                {lines.length > SHOWN_LINES ? (
                  <div className="hui-diff-more">{labels.moreChangedLines(lines.length - SHOWN_LINES)}</div>
                ) : null}
              </div>
            )
          }
          actions={
            <button type="button" className="hui-button" onClick={onLoad}>
              <Icon name="reload" />
              {hasDraft ? labels.loadLatestDiscardingDraft : labels.readAgain}
            </button>
          }
        />
      );
    default: {
      const unreachable: never = change;
      throw new TypeError(`Unknown outside change: ${JSON.stringify(unreachable)}`);
    }
  }
}

import type { ReactElement } from "react";

import { Toggle } from "../controls/Toggle.js";
import { Icon } from "../icons/Icon.js";
import type { ApplyBarProps } from "./ApplyBarProps.js";
import { CommandLine } from "./CommandLine.js";

/**
 * Foot of the panel: the command line reproducing the draft, then the status with apply, discard and live mode. While
 * changes wait to be applied, the status lists them in the sheet on click.
 *
 * @returns The bar.
 */
export function ApplyBar({
  snapshot,
  status,
  shortcut,
  onApply,
  onDiscard,
  onLiveApplyChange,
  onShowPending,
  overrides,
  onCopyCommand,
  labels,
}: ApplyBarProps): ReactElement {
  const isConnected: boolean = snapshot.connection.kind === "open";
  const isApplying: boolean = snapshot.application.kind === "pending";
  const canApply: boolean = isConnected && snapshot.hasPendingChanges && !isApplying && !snapshot.isLiveApply;
  const isListingPending: boolean = snapshot.hasPendingChanges && status.tone === "neutral" && !status.isBusy;
  return (
    <div className="hui-apply-bar">
      <CommandLine overrides={overrides} onCopy={onCopyCommand} labels={labels} />
      <div className="hui-apply-row">
        <div className="hui-status" data-tone={status.tone} role="status" aria-live="polite">
          {status.isBusy && <span className="hui-spinner" aria-hidden="true" />}
          {status.tone === "error" || status.tone === "warning" ? <Icon name="warning" /> : null}
          {isListingPending ? (
            <button type="button" className="hui-status-link" data-tooltip={labels.showPending} onClick={onShowPending}>
              {status.text}
            </button>
          ) : (
            <span className="hui-status-text" data-tooltip={status.text}>
              {status.text}
            </span>
          )}
        </div>
        <Toggle
          isOn={snapshot.isLiveApply}
          text={labels.live}
          label={labels.liveDescription}
          tooltip={labels.liveDescription}
          onChange={onLiveApplyChange}
        />
        <button
          type="button"
          className="hui-secondary"
          disabled={!snapshot.hasPendingChanges || snapshot.isLiveApply}
          data-tooltip={labels.discardDescription}
          onClick={onDiscard}
        >
          <Icon name="discard" />
          {labels.discard}
        </button>
        <button type="button" className="hui-primary" disabled={!canApply} data-tooltip={`${labels.apply} (${shortcut})`} onClick={onApply}>
          {labels.apply}
          <span className="hui-shortcut">{shortcut}</span>
        </button>
      </div>
    </div>
  );
}

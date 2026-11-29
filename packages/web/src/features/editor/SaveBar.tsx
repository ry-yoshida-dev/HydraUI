import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { SaveBarProps } from "./SaveBarProps.js";

/**
 * Foot of the editor: how many edits are unsaved, with buttons to discard or save them, and why the last save or apply
 * failed. A save in progress can be cancelled. With auto apply on, saving also applies; with it off, an apply button
 * appears while the application runs with an older config than the saved files give.
 *
 * @returns The bar.
 */
export function SaveBar({
  changeCount,
  save,
  application,
  isAutoApply,
  hasUnapplied,
  isConnected,
  onSave,
  onCancel,
  onDiscard,
  onReload,
  onApply,
  labels,
}: SaveBarProps): ReactElement {
  const isSaving: boolean = save.kind === "saving";
  const isApplying: boolean = application.kind === "pending";
  const status: string = isSaving
    ? labels.saving
    : changeCount > 0
      ? labels.changeCount(changeCount)
      : isApplying
        ? labels.applying
        : hasUnapplied && !isAutoApply
          ? labels.savedNotApplied
          : labels.noChanges;
  return (
    <footer className="hui-save-bar">
      {save.kind === "failed" ? (
        <div className="hui-save-problem" role="alert">
          <span>{labels.saveFailed(save.message)}</span>
          <button type="button" className="hui-link-button" onClick={onReload}>
            <Icon name="reload" />
            {labels.reload}
          </button>
        </div>
      ) : null}
      {application.kind === "failed" ? (
        <div className="hui-save-problem" role="alert">
          <span>{labels.applyFailed(application.message)}</span>
        </div>
      ) : null}
      <div className="hui-save-row">
        <span className="hui-save-count" role="status" data-empty={changeCount === 0 && !(hasUnapplied && !isAutoApply)}>
          {status}
        </span>
        {!isAutoApply && hasUnapplied ? (
          <button
            type="button"
            className="hui-button"
            disabled={!isConnected || isApplying}
            data-tooltip={labels.applyTooltip}
            onClick={onApply}
          >
            <Icon name="play" />
            {labels.apply}
          </button>
        ) : null}
        <button type="button" className="hui-button" disabled={changeCount === 0 || isSaving} onClick={onDiscard}>
          <Icon name="reset" />
          {labels.discardChanges}
        </button>
        {isSaving ? (
          <button type="button" className="hui-button" onClick={onCancel}>
            <Icon name="close" />
            {labels.cancelSave}
          </button>
        ) : (
          <button
            type="button"
            className="hui-button hui-primary"
            disabled={changeCount === 0 || !isConnected}
            data-tooltip={labels.saveTooltip}
            onClick={onSave}
          >
            <Icon name="check" />
            {isAutoApply ? labels.saveAndApply : labels.save}
          </button>
        )}
      </div>
    </footer>
  );
}

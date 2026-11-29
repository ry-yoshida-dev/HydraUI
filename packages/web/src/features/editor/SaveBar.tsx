import type { ReactElement } from "react";

import type { SaveBarProps } from "./SaveBarProps.js";

/**
 * Foot of the editor: how many edits are unsaved, with buttons to discard or save them, and why the last save failed.
 *
 * @returns The bar.
 */
export function SaveBar({ changeCount, save, onSave, onDiscard, onReload, labels }: SaveBarProps): ReactElement {
  const isSaving: boolean = save.kind === "saving";
  return (
    <footer className="hui-save-bar">
      {save.kind === "failed" ? (
        <div className="hui-save-problem" role="alert">
          <span>{labels.saveFailed(save.message)}</span>
          <button type="button" className="hui-link-button" onClick={onReload}>
            {labels.reload}
          </button>
        </div>
      ) : null}
      <div className="hui-save-row">
        <span className="hui-save-count" role="status" data-empty={changeCount === 0}>
          {isSaving ? labels.saving : changeCount === 0 ? labels.noChanges : labels.changeCount(changeCount)}
        </span>
        <button type="button" className="hui-button" disabled={changeCount === 0 || isSaving} onClick={onDiscard}>
          {labels.discardChanges}
        </button>
        <button
          type="button"
          className="hui-button hui-primary"
          disabled={changeCount === 0 || isSaving}
          data-tooltip={labels.saveTooltip}
          onClick={onSave}
        >
          {labels.save}
        </button>
      </div>
    </footer>
  );
}

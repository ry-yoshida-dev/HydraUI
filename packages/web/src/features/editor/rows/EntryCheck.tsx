import type { ReactElement } from "react";

import type { EntryCheckProps } from "./EntryCheckProps.js";

/**
 * Check box selecting a row for deletion. Where rows cannot be deleted it stays in its place, greyed out, and its
 * tooltip says why.
 *
 * @returns The check box.
 */
export function EntryCheck({ label, isChecked, onCheck, disabledReason }: EntryCheckProps): ReactElement {
  const isDisabled: boolean = disabledReason !== undefined;
  return (
    <input
      type="checkbox"
      className="hui-entry-check"
      checked={isChecked && !isDisabled}
      aria-label={label}
      // aria-disabled rather than disabled, so the box still shows its tooltip saying why.
      aria-disabled={isDisabled ? true : undefined}
      data-tooltip={disabledReason}
      onClick={(event) => {
        if (isDisabled) {
          event.preventDefault();
        }
      }}
      onChange={(event) => {
        if (!isDisabled) {
          onCheck(event.target.checked);
        }
      }}
    />
  );
}

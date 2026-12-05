import { useEffect, useId, useRef, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { CheckedName } from "@/domain/deletion/CheckedName.js";
import type { DeleteConfirmationProps } from "./DeleteConfirmationProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Modal dialog asking before keys are deleted, listing them, references marked as such so that a reference and a key
 * of the same name can be told apart. Cancel has the focus, so Enter does not delete by accident; Escape cancels.
 *
 * @returns The dialog.
 */
export function DeleteConfirmation({ isOpen, entries, onConfirm, onCancel }: DeleteConfirmationProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const titleId: string = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element: HTMLDialogElement | null = dialog.current;
    if (element === null) {
      return;
    }
    if (isOpen && !element.open) {
      element.showModal();
      cancel.current?.focus();
    } else if (!isOpen && element.open) {
      element.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      className="hui-confirm"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId} className="hui-confirm-title">
        {labels.confirmDeleteTitle(entries.length)}
      </h2>
      <ul className="hui-confirm-keys">
        {entries.map((entry: CheckedName) => (
          <li key={`${entry.kind}:${entry.name}`}>
            {entry.name}
            {entry.kind === "reference" ? <span className="hui-confirm-tag">{labels.referenceTag}</span> : null}
          </li>
        ))}
      </ul>
      <p className="hui-confirm-body">{labels.confirmDeleteBody}</p>
      <div className="hui-confirm-actions">
        <button ref={cancel} type="button" className="hui-button" onClick={onCancel}>
          <Icon name="close" />
          {labels.cancel}
        </button>
        <button type="button" className="hui-button hui-danger" onClick={onConfirm}>
          <Icon name="discard" />
          {labels.confirmDelete}
        </button>
      </div>
    </dialog>
  );
}

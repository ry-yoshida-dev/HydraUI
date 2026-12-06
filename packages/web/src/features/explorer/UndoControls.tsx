import { useCallback, useId, useRef, useState, type ReactElement } from "react";

import { AnchoredMenu } from "@/components/AnchoredMenu.js";
import { IconButton } from "@/components/IconButton.js";
import { Icon } from "@/components/icons/Icon.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import { formatEditSummary } from "@/domain/history/formatEditSummary.js";
import type { UndoControlsProps } from "./UndoControlsProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Undo and redo, as in office suites: each tooltip names the change the button undoes or makes again, and the arrow
 * beside undo lists the changes, latest first, to undo several at once. Pointing at a change, or moving to it with the
 * arrow keys, marks it and every later one.
 *
 * @returns The buttons and, while open, the list.
 */
export function UndoControls({ undoSteps, redoSteps, onUndo, onRedo }: UndoControlsProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const menuId: string = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [marked, setMarked] = useState<number>(1);
  const canUndo: boolean = undoSteps.length > 0;
  // With nothing left to undo, the list closes for good rather than coming back with the next change.
  if (isOpen && !canUndo) {
    setIsOpen(false);
  }
  const isMenuShown: boolean = isOpen && canUndo;
  const close = useCallback(() => setIsOpen(false), []);
  const latestFirst: readonly EditStep[] = [...undoSteps].reverse();
  const describe = (step: EditStep | undefined): string | undefined =>
    step === undefined ? undefined : labels.changeInFile(formatEditSummary(step.summary, labels), step.path);

  return (
    <span className="hui-undo">
      <span className="hui-split" data-disabled={canUndo ? undefined : true}>
        <IconButton
          icon="undo"
          label={labels.undo}
          tooltip={labels.undoTooltip(describe(undoSteps.at(-1)))}
          onClick={() => onUndo(1)}
          isDisabled={!canUndo}
        />
        <button
          ref={opener}
          type="button"
          className="hui-split-arrow"
          aria-label={labels.undoHistory}
          aria-haspopup="menu"
          aria-expanded={isMenuShown}
          aria-controls={isMenuShown ? menuId : undefined}
          data-tooltip={labels.undoHistory}
          // aria-disabled rather than disabled, so the arrow still shows its tooltip.
          aria-disabled={canUndo ? undefined : true}
          onClick={() => {
            if (canUndo) {
              setMarked(1);
              setIsOpen((wasOpen: boolean) => !wasOpen);
            }
          }}
        >
          <Icon name="chevronDown" />
        </button>
      </span>
      <IconButton
        icon="redo"
        label={labels.redo}
        tooltip={labels.redoTooltip(describe(redoSteps.at(-1)))}
        onClick={onRedo}
        isDisabled={redoSteps.length === 0}
      />
      {isMenuShown ? (
        <AnchoredMenu
          id={menuId}
          opener={opener}
          onClose={close}
          label={labels.undoHistory}
          isWrapping={false}
          className="hui-history-menu"
          footer={
            // Outside the menu, which holds only its items, and read out as the changes marked change.
            <div className="hui-history-count" aria-live="polite">
              {labels.undoCount(marked)}
            </div>
          }
        >
          {latestFirst.map((step: EditStep, index: number) => (
            <button
              // Steps are new objects each time they move, so their place in the list is what identifies them here.
              key={index}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="hui-menu-item hui-history-item"
              data-marked={index < marked ? true : undefined}
              onPointerEnter={() => setMarked(index + 1)}
              onFocus={() => setMarked(index + 1)}
              onClick={() => {
                setIsOpen(false);
                onUndo(index + 1);
              }}
            >
              <span className="hui-history-change">{formatEditSummary(step.summary, labels)}</span>
              <span className="hui-history-file">{step.path}</span>
            </button>
          ))}
        </AnchoredMenu>
      ) : null}
    </span>
  );
}

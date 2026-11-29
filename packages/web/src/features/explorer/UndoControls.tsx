import { useCallback, useId, useRef, useState, type KeyboardEvent, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/useAnchoredPopup.js";
import { IconButton } from "@/components/IconButton.js";
import { Icon } from "@/components/icons/Icon.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import type { UndoControlsProps } from "./UndoControlsProps.js";

/**
 * Undo and redo, as in office suites: each tooltip names the change the button undoes or makes again, and the arrow
 * beside undo lists the changes, latest first, to undo several at once. Pointing at a change, or moving to it with the
 * arrow keys, marks it and every later one.
 *
 * @returns The buttons and, while open, the list.
 */
export function UndoControls({ undoSteps, redoSteps, onUndo, onRedo, labels }: UndoControlsProps): ReactElement {
  const menuId: string = useId();
  const opener = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [marked, setMarked] = useState<number>(1);
  const close = useCallback(() => setIsOpen(false), []);
  const position = useAnchoredPopup(isOpen, close, opener, menu);
  const latestFirst: readonly EditStep[] = [...undoSteps].reverse();
  const canUndo: boolean = undoSteps.length > 0;
  const describe = (step: EditStep | undefined): string | undefined =>
    step === undefined ? undefined : labels.changeInFile(labels.editSummary(step.summary), step.path);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const items: readonly HTMLElement[] = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const current: number = items.findIndex((item: HTMLElement) => item === document.activeElement);
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && items.length > 0) {
      event.preventDefault();
      const step: number = event.key === "ArrowDown" ? 1 : -1;
      items[Math.max(0, Math.min(items.length - 1, current + step))]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      opener.current?.focus();
    }
  };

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
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          data-tooltip={labels.undoHistory}
          disabled={!canUndo}
          onClick={() => {
            setMarked(1);
            setIsOpen((wasOpen: boolean) => !wasOpen);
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
      {isOpen && canUndo ? (
        <div
          ref={menu}
          id={menuId}
          className="hui-menu hui-history-menu"
          role="menu"
          aria-label={labels.undoHistory}
          style={position}
          onKeyDown={onMenuKeyDown}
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
              <span className="hui-history-change">{labels.editSummary(step.summary)}</span>
              <span className="hui-history-file">{step.path}</span>
            </button>
          ))}
          <div className="hui-history-count" aria-live="polite">
            {labels.undoCount(marked)}
          </div>
        </div>
      ) : null}
    </span>
  );
}

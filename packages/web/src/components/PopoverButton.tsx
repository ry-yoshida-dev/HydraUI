import { useCallback, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactElement } from "react";

import { useAnchoredPopup } from "@/behaviors/popups/useAnchoredPopup.js";
import type { PopoverButtonProps } from "./PopoverButtonProps.js";

/**
 * Button opening a small panel of details below it, kept inside the viewport and given the focus. Escape closes it and
 * gives the focus back to the button; so does a click on the button again. A click elsewhere, scrolling, or the focus
 * leaving the panel for anything but the button, as with Tab, closes it.
 *
 * @returns The button and, while open, the panel.
 */
export function PopoverButton({ trigger, label, tooltip, className, tone, children }: PopoverButtonProps): ReactElement {
  const panelId: string = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const close = useCallback(() => setIsOpen(false), []);
  const position = useAnchoredPopup(isOpen, close, button, panel);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      close();
      button.current?.focus();
    }
  };

  // The focus moving to the button is left to its click, which closes the panel itself.
  const onBlur = (event: FocusEvent<HTMLElement>): void => {
    const next: EventTarget | null = event.relatedTarget;
    if (next instanceof Node && panel.current?.contains(next) !== true && button.current?.contains(next) !== true) {
      close();
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        data-tone={tone}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        data-tooltip={tooltip ?? label}
        onClick={() => setIsOpen((wasOpen: boolean) => !wasOpen)}
        onKeyDown={onKeyDown}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          ref={panel}
          id={panelId}
          className="hui-popover"
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          style={position}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        >
          {children}
        </div>
      )}
    </>
  );
}

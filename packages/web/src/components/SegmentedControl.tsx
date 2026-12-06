import { useRef, type KeyboardEvent, type ReactElement } from "react";

import { segmentIndexAfter } from "@/domain/keys/segmentIndexAfter.js";
import type { SegmentedControlProps } from "./SegmentedControlProps.js";
import type { SegmentOption } from "./SegmentOption.js";

/**
 * Radio group drawn as segments. Only the chosen segment is in the tab order, and the arrow keys, Home and End move the
 * choice, passing over disabled segments.
 *
 * @returns The group.
 */
export function SegmentedControl({ options, value, onChange, label }: SegmentedControlProps): ReactElement {
  const group = useRef<HTMLDivElement>(null);
  const selectedIndex: number = options.findIndex((option: SegmentOption) => option.value === value);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const disabled: readonly boolean[] = options.map((option: SegmentOption) => option.isDisabled === true);
    const next: number | undefined = segmentIndexAfter(event.key, disabled, selectedIndex);
    const option: SegmentOption | undefined = next === undefined ? undefined : options[next];
    if (next === undefined || option === undefined) {
      return;
    }
    event.preventDefault();
    onChange(option.value);
    const button: Element | undefined = group.current?.querySelectorAll("[role=radio]")[next];
    if (button instanceof HTMLElement) {
      button.focus();
    }
  };

  return (
    <div ref={group} className="hui-segments" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {options.map((option: SegmentOption, index: number) => {
        const isSelected: boolean = index === selectedIndex;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            className="hui-segment"
            aria-checked={isSelected}
            aria-label={option.label}
            data-tooltip={option.tooltip}
            // aria-disabled rather than disabled, so the segment still shows its tooltip saying why.
            aria-disabled={option.isDisabled === true}
            tabIndex={isSelected || (selectedIndex === -1 && index === 0) ? 0 : -1}
            onClick={() => {
              if (option.isDisabled !== true) {
                onChange(option.value);
              }
            }}
          >
            {option.content}
          </button>
        );
      })}
    </div>
  );
}

import { useRef, type KeyboardEvent, type ReactElement } from "react";

import type { SegmentedControlProps } from "./SegmentedControlProps.js";
import type { SegmentOption } from "./SegmentOption.js";

/**
 * Radio group drawn as segments or chips. Only the chosen segment is in the tab order, and the arrow keys, Home and
 * End move the choice, passing over disabled segments.
 *
 * @returns The group.
 */
export function SegmentedControl({ options, value, onChange, label, isWrapping = false }: SegmentedControlProps): ReactElement {
  const group = useRef<HTMLDivElement>(null);
  const selectedIndex: number = options.findIndex((option: SegmentOption) => option.value === value);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const steps: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const step: number | undefined = steps[event.key];
    const enabled: readonly number[] = options.flatMap((option: SegmentOption, index: number) =>
      option.isDisabled === true ? [] : [index],
    );
    let next: number | undefined;
    if (step !== undefined && enabled.length > 0) {
      const at: number = enabled.indexOf(selectedIndex);
      next = enabled[((at === -1 ? 0 : at) + step + enabled.length) % enabled.length];
    } else if (event.key === "Home") {
      next = enabled[0];
    } else if (event.key === "End") {
      next = enabled.at(-1);
    }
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
    <div
      ref={group}
      className={isWrapping ? "hui-segments hui-wrapping" : "hui-segments"}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((option: SegmentOption, index: number) => {
        const isSelected: boolean = index === selectedIndex;
        const flags: Record<string, boolean> = Object.fromEntries(
          Object.entries(option.marks ?? {}).map(([mark, isOn]: [string, boolean]) => [`data-${mark}`, isOn]),
        );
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
            {...flags}
          >
            {option.content}
          </button>
        );
      })}
    </div>
  );
}

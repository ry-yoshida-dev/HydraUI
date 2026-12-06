import type { ReactElement } from "react";

import type { ToggleProps } from "./ToggleProps.js";

/**
 * On/off switch over a native checkbox, so it keeps keyboard and form behavior. A disabled switch stays focusable and
 * its tooltip says why it cannot be turned, but it does not change.
 *
 * @returns The labeled switch.
 */
export function Toggle({ isOn, onChange, text, label, tooltip, disabledReason, id }: ToggleProps): ReactElement {
  const isDisabled: boolean = disabledReason !== undefined;
  const shownTooltip: string | undefined =
    disabledReason === undefined ? tooltip : tooltip === undefined ? disabledReason : `${tooltip}\n${disabledReason}`;
  return (
    <label className="hui-toggle" data-tooltip={shownTooltip} data-disabled={isDisabled}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={isOn}
        aria-label={label}
        // aria-disabled rather than disabled, so the switch can still be reached and tell why it cannot be turned.
        aria-disabled={isDisabled ? true : undefined}
        aria-description={disabledReason}
        onChange={(event) => {
          if (!isDisabled) {
            onChange(event.target.checked);
          }
        }}
      />
      <span className="hui-switch" />
      <span className="hui-toggle-text">{text}</span>
    </label>
  );
}

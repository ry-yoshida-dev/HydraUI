import type { ReactElement } from "react";

import type { ToggleProps } from "./ToggleProps.js";

/**
 * On/off switch over a native checkbox, so it keeps keyboard and form behavior.
 *
 * @returns The labeled switch.
 */
export function Toggle({ isOn, onChange, text, label, tooltip, isAutoFocused = false, isDisabled = false }: ToggleProps): ReactElement {
  return (
    <label className="hui-toggle" data-tooltip={tooltip} data-disabled={isDisabled}>
      <input
        type="checkbox"
        role="switch"
        checked={isOn}
        aria-label={label}
        autoFocus={isAutoFocused}
        disabled={isDisabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="hui-switch" />
      <span className="hui-toggle-text">{text}</span>
    </label>
  );
}

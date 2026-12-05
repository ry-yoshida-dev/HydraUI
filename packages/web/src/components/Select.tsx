import type { ReactElement } from "react";

import { Icon } from "./icons/Icon.js";
import type { SelectProps } from "./SelectProps.js";

/**
 * Native select drawn with a chevron, optionally a glyph before its text. A disabled select takes no pointer events, so
 * its box carries the tooltip saying why.
 *
 * @returns The select in its box.
 */
export function Select({ id, value, onChange, label, disabledReason, icon, className, children }: SelectProps): ReactElement {
  const isDisabled: boolean = disabledReason !== undefined;
  return (
    <span
      className={className === undefined ? "hui-select-wrap" : `hui-select-wrap ${className}`}
      data-tooltip={disabledReason}
      data-disabled={isDisabled ? true : undefined}
    >
      {icon === undefined ? null : <Icon name={icon} />}
      <select
        id={id}
        className="hui-entry-select"
        value={value}
        aria-label={label}
        disabled={isDisabled ? true : undefined}
        onChange={onChange === undefined ? undefined : (event) => onChange(event.target.value)}
      >
        {children}
      </select>
      <Icon name="chevronDown" />
    </span>
  );
}

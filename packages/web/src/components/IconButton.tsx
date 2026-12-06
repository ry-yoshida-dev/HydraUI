import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { IconButtonProps } from "./IconButtonProps.js";

/**
 * Icon-only button named by its label, which is also its tooltip. A disabled button stays focusable and keeps its
 * tooltip, but does nothing.
 *
 * @returns The button.
 */
export function IconButton({
  icon,
  label,
  tooltip,
  onClick,
  isDisabled = false,
  isSmall = false,
  isExpanded,
  controls,
  ref,
}: IconButtonProps): ReactElement {
  return (
    <button
      ref={ref}
      type="button"
      className={isSmall ? "hui-icon-button hui-small" : "hui-icon-button"}
      aria-label={label}
      aria-expanded={isExpanded}
      aria-controls={controls}
      data-tooltip={tooltip ?? label}
      // aria-disabled rather than disabled, so the button still shows its tooltip saying what it does or why it cannot.
      aria-disabled={isDisabled ? true : undefined}
      onClick={isDisabled ? undefined : onClick}
    >
      <Icon name={icon} />
    </button>
  );
}

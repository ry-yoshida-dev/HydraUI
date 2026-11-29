import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { IconButtonProps } from "./IconButtonProps.js";

/**
 * Icon-only button named by its label, which is also its tooltip.
 *
 * @returns The button.
 */
export function IconButton({
  icon,
  label,
  tooltip,
  onClick,
  isDisabled = false,
  isPressed,
  isSmall = false,
}: IconButtonProps): ReactElement {
  return (
    <button
      type="button"
      className={isSmall ? "hui-icon-button hui-small" : "hui-icon-button"}
      aria-label={label}
      aria-pressed={isPressed}
      data-tooltip={tooltip ?? label}
      disabled={isDisabled}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  );
}

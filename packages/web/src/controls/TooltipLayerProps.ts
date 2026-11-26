import type { RefObject } from "react";

/**
 * Props of {@link TooltipLayer}.
 */
export interface TooltipLayerProps {
  /** Element whose descendants carrying `data-tooltip` show a tooltip on hover and focus. */
  readonly scope: RefObject<HTMLElement | null>;
}

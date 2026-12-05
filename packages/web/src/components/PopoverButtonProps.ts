import type { ReactNode } from "react";

/**
 * Props of {@link PopoverButton}.
 */
export interface PopoverButtonProps {
  /** Content of the button, such as an icon. */
  readonly trigger: ReactNode;
  /** Accessible name of the button and of the panel. */
  readonly label: string;
  /** Tooltip of the button; the label when undefined. */
  readonly tooltip?: string | undefined;
  /** Class of the button. */
  readonly className: string;
  /** Data attribute `data-tone` of the button, for its color. */
  readonly tone?: string | undefined;
  /** Content of the panel. */
  readonly children: ReactNode;
}

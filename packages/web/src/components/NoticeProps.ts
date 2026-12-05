import type { ReactNode } from "react";

/**
 * Props of {@link Notice}.
 */
export interface NoticeProps {
  /** `warning` for something to look at, `danger` for something that did not happen. */
  readonly tone: "warning" | "danger";
  readonly message: string;
  /** More to show under the message, such as the lines that changed. */
  readonly details?: ReactNode | undefined;
  /** Buttons acting on the notice, such as trying again. */
  readonly actions?: ReactNode | undefined;
  /** Called by a button after the actions that dismisses the notice; without it, there is none. */
  readonly onDismiss?: (() => void) | undefined;
  /** Text of the button dismissing the notice. */
  readonly dismissLabel?: string | undefined;
}

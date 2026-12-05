import type { ReactNode } from "react";

/**
 * Props of {@link Notice}.
 */
export interface NoticeProps {
  /** `warning` for something to look at, `danger` for something that did not happen. */
  readonly tone: "warning" | "danger";
  readonly message: string;
  /** More to show under the message, such as the lines that changed. */
  readonly details?: ReactNode;
  /** Buttons acting on the notice, such as trying again or dismissing it. */
  readonly actions?: ReactNode;
}

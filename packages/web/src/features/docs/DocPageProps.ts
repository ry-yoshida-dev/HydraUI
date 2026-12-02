import type { ReactNode } from "react";

/**
 * Props of {@link DocPage}.
 */
export interface DocPageProps {
  /** Names the topic shown; another one takes the focus. */
  readonly topicKey: string;
  /** Text of the button back to the keys. */
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly children: ReactNode;
}

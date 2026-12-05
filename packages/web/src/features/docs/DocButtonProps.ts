import type { DocTopic } from "@/domain/docs/DocTopic.js";

/**
 * Props of {@link DocButton}.
 */
export interface DocButtonProps {
  /** What the explanation opened is about. */
  readonly topic: DocTopic;
  /** Key or file the explanation is about, naming the button. */
  readonly name: string;
  readonly isOpen: boolean;
  readonly onClick: () => void;
}

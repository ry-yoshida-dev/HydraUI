import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link DocButton}.
 */
export interface DocButtonProps {
  /** Key or file the explanation is about, naming the button. */
  readonly name: string;
  readonly isOpen: boolean;
  readonly onClick: () => void;
  readonly labels: ExplorerLabels;
}

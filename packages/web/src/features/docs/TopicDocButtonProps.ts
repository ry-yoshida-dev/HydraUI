import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocTopic } from "@/domain/docs/DocTopic.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link TopicDocButton}.
 */
export interface TopicDocButtonProps {
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  /** What the button opens. */
  readonly topic: DocTopic;
  /** Key or file named by the button. */
  readonly name: string;
  readonly labels: ExplorerLabels;
}

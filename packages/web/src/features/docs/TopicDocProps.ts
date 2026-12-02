import type { DocSection, FileDoc } from "@hydra-ui/core";

import type { DocTopic } from "@/domain/docs/DocTopic.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link TopicDoc}.
 */
export interface TopicDocProps {
  readonly doc: FileDoc;
  readonly topic: DocTopic;
  /** Whether to start with the key and its title; off where a header above already names them. */
  readonly hasHeading: boolean;
  /** Parts naming no key of the file, noted under the file's explanation for its author. */
  readonly unmatched: readonly DocSection[];
  readonly labels: ExplorerLabels;
}

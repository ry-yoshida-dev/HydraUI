import type { FileDoc } from "@hydra-ui/core";

import type { DocTopic } from "@/domain/docs/DocTopic.js";

/**
 * Props of {@link DocTitle}.
 */
export interface DocTitleProps {
  readonly doc: FileDoc;
  readonly topic: DocTopic;
  /** Name of the file, for the explanation of the file. */
  readonly fileName: string;
}

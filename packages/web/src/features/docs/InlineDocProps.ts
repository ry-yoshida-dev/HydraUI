import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { DocTopic } from "@/domain/docs/DocTopic.js";

/**
 * Props of {@link InlineDoc}.
 */
export interface InlineDocProps {
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  readonly placement: DocPlacement;
  /** What the place it is drawn in is about: the file at the top of the keys, or a key under its row. */
  readonly topic: DocTopic;
}

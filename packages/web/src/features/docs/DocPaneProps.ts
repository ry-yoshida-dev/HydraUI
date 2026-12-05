import type { RefObject } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link DocPane}.
 */
export interface DocPaneProps {
  /** The explanation shown, from {@link useFileDoc}. */
  readonly docs: FileDocHandle;
  readonly placement: DocPlacement;
  /** Element a pane beside the panel opens beside. */
  readonly anchor: RefObject<HTMLElement | null>;
  /** Name of the file, for the explanation of the file. */
  readonly fileName: string;
  readonly labels: ExplorerLabels;
}

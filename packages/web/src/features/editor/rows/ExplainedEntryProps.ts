import type { ReactNode } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Props of {@link ExplainedEntry}.
 */
export interface ExplainedEntryProps {
  /** Key the row's explanation is found under, such as `train.lr`. */
  readonly docKey: string;
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  readonly docPlacement: DocPlacement;
  readonly labels: ExplorerLabels;
  /** The row. */
  readonly children: ReactNode;
}

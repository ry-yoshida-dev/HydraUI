import type { ReactElement, ReactNode } from "react";

import type { FileDocHandle } from "@/behaviors/docs/FileDocHandle.js";
import type { DocPlacement } from "@/domain/docs/DocPlacement.js";

/**
 * Props of {@link ExplainedEntry}.
 */
export interface ExplainedEntryProps {
  /** Key the row's explanation is found under, such as `train.lr`. */
  readonly docKey: string;
  /** Name of the row, which its button opening the explanation is named after. */
  readonly name: string;
  /** The explanation shown, from `useFileDoc`. */
  readonly docs: FileDocHandle;
  readonly docPlacement: DocPlacement;
  /** The row, given the button opening its explanation, or undefined where it has none. */
  readonly children: (docButton: ReactElement | undefined) => ReactNode;
}

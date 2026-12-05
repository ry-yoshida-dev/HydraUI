import type { RefObject } from "react";

import type { DocPlacement } from "@/domain/docs/DocPlacement.js";

/**
 * Options of {@link useFileDoc}.
 */
export interface FileDocOptions {
  /** File shown; undefined while none is. */
  readonly path: string | undefined;
  /** The file's Markdown explanation from the server; null when there is none. */
  readonly docText: string | null;
  /** Keys the explanation can name, from `docKeysOf`; its parts naming none are pointed out with the file's. */
  readonly keys: ReadonlySet<string>;
  /** Where explanations open. */
  readonly placement: DocPlacement;
  /** Whether explanations can be shown now, as in the form rather than the YAML. */
  readonly isShown: boolean;
  /** Element holding the buttons that open explanations. */
  readonly root: RefObject<HTMLElement | null>;
}

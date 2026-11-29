import type { ConfigFile } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { Language } from "@/domain/labels/Language.js";

/**
 * Props of {@link ConfigFileTree}.
 */
export interface ConfigFileTreeProps {
  /** Files of the config directory, such as a document's `files`. */
  readonly files: readonly ConfigFile[];
  /** File drawn as chosen. */
  readonly selectedFile?: string | undefined;
  /** Called with the file the user picks; without it the files cannot be picked. */
  readonly onSelectFile?: ((path: string) => void) | undefined;
  /** Filter text: only files whose path contains it are listed, with every directory open. */
  readonly filter?: string | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: Language | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

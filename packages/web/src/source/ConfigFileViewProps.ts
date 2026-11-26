import type { CSSProperties } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import type { PanelLanguage } from "../labels/PanelLanguage.js";
import type { FileText } from "./FileText.js";

/**
 * Props of {@link ConfigFileView}.
 */
export interface ConfigFileViewProps {
  /** File shown, relative to the config directory; undefined when none is chosen. */
  readonly path: string | undefined;
  /** Its text, such as from `useConfigFileText`. */
  readonly text: FileText;
  /** Whether the current config uses the file; marks it as not used when false. */
  readonly isInUse?: boolean | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: PanelLanguage | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

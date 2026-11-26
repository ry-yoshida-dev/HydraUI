import type { ConfigSource } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import type { PanelLanguage } from "../labels/PanelLanguage.js";

/**
 * Props of {@link ConfigStructureMap}.
 */
export interface ConfigStructureMapProps {
  /** Configs loaded, such as a document's `sources`. */
  readonly sources: ConfigSource;
  /** File drawn as chosen. */
  readonly selectedFile?: string | undefined;
  /** Called with the file of a config the user picks; without it the configs cannot be picked. */
  readonly onSelectFile?: ((path: string) => void) | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: PanelLanguage | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

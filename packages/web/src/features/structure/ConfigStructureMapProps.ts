import type { ConfigDependency, ConfigSource } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { Language } from "@/domain/labels/Language.js";

/**
 * Props of {@link ConfigStructureMap}.
 */
export interface ConfigStructureMapProps {
  /** Configs loaded, such as a document's `sources`. */
  readonly sources: ConfigSource;
  /** Dependencies between the configs, such as a document's `dependencies`; without them the switch is disabled. */
  readonly dependencies?: readonly ConfigDependency[] | undefined;
  /** Whether dependencies are drawn at first, before the switch is used; defaults to `true`. */
  readonly shouldInitiallyShowDependencies?: boolean | undefined;
  /** File drawn as chosen. */
  readonly selectedFile?: string | undefined;
  /** Called with the file of a config the user picks; without it the configs cannot be picked. */
  readonly onSelectFile?: ((path: string) => void) | undefined;
  /** Filter text: boxes of configs whose file does not contain it are dimmed. */
  readonly filter?: string | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: Language | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

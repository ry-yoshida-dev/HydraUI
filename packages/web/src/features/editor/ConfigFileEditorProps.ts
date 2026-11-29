import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { Language } from "@/domain/labels/Language.js";

/**
 * Props of {@link ConfigFileEditor}.
 */
export interface ConfigFileEditorProps {
  /** Session the file is read and saved through. */
  readonly session: ConfigSession;
  /** File relative to the config directory; undefined shows a prompt to choose one. */
  readonly path: string | undefined;
  /** Whether the current config loads the file; false marks it unused. */
  readonly isInUse?: boolean | undefined;
  /** Filter text: only keys of the level shown that contain it are listed. */
  readonly filter?: string | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: Language | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  /** Size the editor here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties | undefined;
}

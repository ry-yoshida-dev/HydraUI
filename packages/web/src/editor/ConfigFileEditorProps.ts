import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import type { PanelLanguage } from "../labels/PanelLanguage.js";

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
  /** Language of the text; defaults to the browser's language. */
  readonly language?: PanelLanguage | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  /** Size the editor here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties | undefined;
}

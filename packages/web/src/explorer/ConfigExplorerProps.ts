import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "../labels/ExplorerLabels.js";
import type { PanelLanguage } from "../labels/PanelLanguage.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * Props of {@link ConfigExplorer}.
 */
export interface ConfigExplorerProps {
  /** Session to show, such as one from `useConfigSession`. */
  readonly session: ConfigSession;
  /** Outline shown first. Default `structure`. */
  readonly defaultView?: ExplorerView | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: PanelLanguage | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  /** Size the explorer here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties | undefined;
}

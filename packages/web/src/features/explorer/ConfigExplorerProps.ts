import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { Language } from "@/domain/labels/Language.js";
import type { DocPlacement } from "@/features/docs/DocPlacement.js";
import type { ExplorerView } from "./ExplorerView.js";

/**
 * Props of {@link ConfigExplorer}.
 */
export interface ConfigExplorerProps {
  /** Session to show, such as one from `useConfigSession`. */
  readonly session: ConfigSession;
  /** Outline shown first. Default `structure`. */
  readonly defaultView?: ExplorerView | undefined;
  /**
   * Where explanations of keys and files open, for files the server has explanations of: `inline`, `beside`, `page` or
   * `split`, see {@link DocPlacement}. Default `beside`: next to the explorer, over the application's view.
   */
  readonly docPlacement?: DocPlacement | undefined;
  /** Language of the text; defaults to the browser's language. */
  readonly language?: Language | undefined;
  /** Text replacing entries of the language's text. */
  readonly labels?: Partial<ExplorerLabels> | undefined;
  readonly className?: string | undefined;
  /** Size the explorer here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties | undefined;
}

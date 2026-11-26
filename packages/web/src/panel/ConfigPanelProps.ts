import type { ConfigSession } from "@hydra-ui/core";
import type { CSSProperties } from "react";

import type { ConfigPanelLabels } from "../labels/ConfigPanelLabels.js";
import type { PanelLanguage } from "../labels/PanelLanguage.js";

/**
 * Props of {@link ConfigPanel}.
 */
export interface ConfigPanelProps {
  /** Session to edit, such as one from `useConfigSession`. */
  readonly session: ConfigSession;
  /** Language shown first; the user can switch it in the header. Defaults to the browser's language. */
  readonly defaultLanguage?: PanelLanguage;
  /** Text replacing entries of the chosen language's text, in every language. */
  readonly labels?: Partial<ConfigPanelLabels>;
  readonly className?: string;
  /** Size the panel here; it fills the box it is given and scrolls inside. */
  readonly style?: CSSProperties;
}

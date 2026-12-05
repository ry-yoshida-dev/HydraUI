import { createContext } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";

/**
 * Text of the part being drawn, provided by each part from its `language` and `labels` props, so that the controls
 * inside it read it with {@link useLabels} instead of being handed it.
 */
export const LabelsContext = createContext<ExplorerLabels | undefined>(undefined);

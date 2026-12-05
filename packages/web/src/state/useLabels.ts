import { useContext } from "react";

import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { LabelsContext } from "./LabelsContext.js";

/**
 * Text of the part a control is drawn in.
 *
 * @returns The labels the part provides.
 * @throws {@link ReferenceError} If no part provides labels, as for a control drawn outside the parts.
 */
export function useLabels(): ExplorerLabels {
  const labels: ExplorerLabels | undefined = useContext(LabelsContext);
  if (labels === undefined) {
    throw new ReferenceError("Controls of the parts must be drawn inside a part providing its labels");
  }
  return labels;
}

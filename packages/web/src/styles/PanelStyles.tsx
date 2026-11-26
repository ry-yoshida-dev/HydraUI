import type { ReactElement } from "react";

import { panelStyleSheet } from "./styleSheet.js";

/**
 * Injects the panel's style sheet once per document, however many panels render.
 *
 * @returns The hoisted style element.
 */
export function PanelStyles(): ReactElement {
  return (
    <style href="hydra-ui" precedence="default">
      {panelStyleSheet}
    </style>
  );
}

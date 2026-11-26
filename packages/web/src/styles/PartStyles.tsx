import type { ReactElement } from "react";

import { partStyleSheet } from "./partStyleSheet.js";

/**
 * Injects the style sheet of the explorer parts once per document, however many parts render.
 *
 * @returns The hoisted style element.
 */
export function PartStyles(): ReactElement {
  return (
    <style href="hydra-ui-parts" precedence="default">
      {partStyleSheet}
    </style>
  );
}

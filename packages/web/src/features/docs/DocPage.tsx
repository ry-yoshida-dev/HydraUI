import type { ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { DocPageProps } from "./DocPageProps.js";

/**
 * Explanation shown in place of the keys, across the whole editor, with a button back to them. Escape goes back too.
 *
 * @returns The page.
 */
export function DocPage({ backLabel, onBack, children }: DocPageProps): ReactElement {
  return (
    <div
      className="hui-doc-page"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onBack();
        }
      }}
    >
      <button type="button" className="hui-link-button hui-doc-back" onClick={onBack}>
        <Icon name="back" />
        {backLabel}
      </button>
      {children}
    </div>
  );
}

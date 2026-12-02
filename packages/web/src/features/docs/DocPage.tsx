import { useEffect, useRef, type ReactElement } from "react";

import { Icon } from "@/components/icons/Icon.js";
import type { DocPageProps } from "./DocPageProps.js";

/**
 * Explanation shown in place of the keys, across the whole editor, with a button back to them. It takes the focus for
 * each topic; Escape goes back too.
 *
 * @returns The page.
 */
export function DocPage({ topicKey, backLabel, onBack, children }: DocPageProps): ReactElement {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    page.current?.focus();
  }, [topicKey]);
  return (
    <div
      ref={page}
      className="hui-doc-page"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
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

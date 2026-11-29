import type { ReactElement } from "react";

import { IconButton } from "@/components/IconButton.js";
import type { DocSplitProps } from "./DocSplitProps.js";

/**
 * Lower half of the editor, always explaining the key last focused or the file, so the explanation follows as the keys
 * are gone through. It can be folded down to its head.
 *
 * @returns The pane.
 */
export function DocSplit({ title, isCollapsed, onCollapsedChange, children, labels }: DocSplitProps): ReactElement {
  return (
    <section className="hui-doc-split" data-collapsed={isCollapsed} aria-label={labels.docPane}>
      <div className="hui-doc-pane-head">
        {title}
        <IconButton
          icon={isCollapsed ? "chevronUp" : "chevronDown"}
          label={isCollapsed ? labels.showDoc : labels.hideDoc}
          onClick={() => onCollapsedChange(!isCollapsed)}
        />
      </div>
      {isCollapsed ? null : <div className="hui-doc-scroll">{children}</div>}
    </section>
  );
}

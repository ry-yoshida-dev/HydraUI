import { useId, type ReactElement } from "react";

import { IconButton } from "@/components/IconButton.js";
import type { DocSplitProps } from "./DocSplitProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Lower half of the editor, always explaining the key last focused or the file, so the explanation follows as the keys
 * are gone through. It can be folded down to its head.
 *
 * @returns The pane.
 */
export function DocSplit({ title, isCollapsed, onCollapsedChange, children }: DocSplitProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const scrollId: string = useId();
  return (
    <section className="hui-doc-split" data-collapsed={isCollapsed} aria-label={labels.docPane}>
      <div className="hui-doc-pane-head">
        {title}
        <IconButton
          icon={isCollapsed ? "chevronUp" : "chevronDown"}
          label={isCollapsed ? labels.showDoc : labels.hideDoc}
          onClick={() => onCollapsedChange(!isCollapsed)}
          isExpanded={!isCollapsed}
          controls={isCollapsed ? undefined : scrollId}
        />
      </div>
      {isCollapsed ? null : (
        <div id={scrollId} className="hui-doc-scroll">
          {children}
        </div>
      )}
    </section>
  );
}

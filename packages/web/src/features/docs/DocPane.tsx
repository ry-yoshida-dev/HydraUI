import type { ReactElement } from "react";

import { topicIdOf } from "@/domain/docs/topicIdOf.js";
import { DocDrawer } from "./DocDrawer.js";
import type { DocPaneProps } from "./DocPaneProps.js";
import { DocSplit } from "./DocSplit.js";
import { DocTitle } from "./DocTitle.js";
import { TopicDoc } from "./TopicDoc.js";

/**
 * The explanation shown outside the keys: in the lower half of the editor for `split`, beside the panel for `beside`,
 * and nothing for the places inside the keys.
 *
 * @returns The pane, or nothing.
 */
export function DocPane({ docs, placement, anchor, fileName, labels }: DocPaneProps): ReactElement | null {
  const { doc, topic } = docs;
  if (doc === undefined || topic === undefined || (placement !== "split" && placement !== "beside")) {
    return null;
  }
  const title: ReactElement = <DocTitle doc={doc} topic={topic} fileName={fileName} />;
  const body: ReactElement = <TopicDoc doc={doc} topic={topic} hasHeading={false} unmatched={docs.unmatched} labels={labels} />;
  return placement === "split" ? (
    <DocSplit title={title} isCollapsed={docs.isSplitCollapsed} onCollapsedChange={docs.setSplitCollapsed} labels={labels}>
      {body}
    </DocSplit>
  ) : (
    <DocDrawer anchor={anchor} topicKey={topicIdOf(topic)} title={title} onClose={docs.close} labels={labels}>
      {body}
    </DocDrawer>
  );
}

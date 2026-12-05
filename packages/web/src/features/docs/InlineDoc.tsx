import type { ReactElement } from "react";

import { isSameTopic } from "@/domain/docs/isSameTopic.js";
import type { InlineDocProps } from "./InlineDocProps.js";
import { TopicDoc } from "./TopicDoc.js";

/**
 * The explanation of a topic opened `inline`, in the place drawn for it among the keys; nothing for other placements
 * or while another topic is open.
 *
 * @returns The explanation, or nothing.
 */
export function InlineDoc({ docs, placement, topic, labels }: InlineDocProps): ReactElement | null {
  if (placement !== "inline" || docs.doc === undefined || !isSameTopic(docs.topic, topic)) {
    return null;
  }
  return (
    <div className="hui-doc-inline">
      <TopicDoc doc={docs.doc} topic={topic} hasHeading unmatched={docs.unmatched} labels={labels} />
    </div>
  );
}

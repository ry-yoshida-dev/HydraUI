import type { ReactElement } from "react";

import type { DocTopic } from "@/domain/docs/DocTopic.js";
import { InlineDoc } from "@/features/docs/InlineDoc.js";
import { TopicDocButton } from "@/features/docs/TopicDocButton.js";
import type { ExplainedEntryProps } from "./ExplainedEntryProps.js";

/**
 * Box around a row naming its key, which the split pane follows when the row takes the focus, with the key's
 * explanation under the row when it is opened inline. The row is given the button opening the explanation, where there
 * is one.
 *
 * @returns The box.
 */
export function ExplainedEntry({ docKey, name, docs, docPlacement, children }: ExplainedEntryProps): ReactElement {
  const topic: DocTopic = { kind: "key", key: docKey };
  return (
    <div className="hui-doc-anchor" data-doc-key={docKey}>
      {children(docs.hasDoc(topic) ? <TopicDocButton docs={docs} topic={topic} name={name} /> : undefined)}
      <InlineDoc docs={docs} placement={docPlacement} topic={topic} />
    </div>
  );
}

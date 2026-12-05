import type { ReactElement } from "react";

import { InlineDoc } from "@/features/docs/InlineDoc.js";
import type { ExplainedEntryProps } from "./ExplainedEntryProps.js";

/**
 * Box around a row naming its key, which the split pane follows when the row takes the focus, with the key's
 * explanation under the row when it is opened inline.
 *
 * @returns The box.
 */
export function ExplainedEntry({ docKey, docs, docPlacement, labels, children }: ExplainedEntryProps): ReactElement {
  return (
    <div className="hui-doc-anchor" data-doc-key={docKey}>
      {children}
      <InlineDoc docs={docs} placement={docPlacement} topic={{ kind: "key", key: docKey }} labels={labels} />
    </div>
  );
}

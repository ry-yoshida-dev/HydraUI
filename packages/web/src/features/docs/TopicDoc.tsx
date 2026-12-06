import type { DocSection } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { MarkdownView } from "./MarkdownView.js";
import type { TopicDocProps } from "./TopicDocProps.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * The explanation of the file or of one of its keys, or a note that there is none. Under the file's, quiet notes name
 * the parts whose headings match no key and the keys explained more than once, so that the author can fix them.
 *
 * @returns The explanation.
 */
export function TopicDoc({ doc, topic, hasHeading, unmatched }: TopicDocProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  switch (topic.kind) {
    case "file":
      return (
        <article className="hui-doc">
          {doc.overview === null ? <p className="hui-doc-none">{labels.noFileDoc}</p> : <MarkdownView markdown={doc.overview} />}
          {unmatched.length === 0 ? null : (
            <p className="hui-doc-unmatched">{labels.unmatchedDocSections(unmatched.map((section: DocSection) => section.key))}</p>
          )}
          {doc.duplicateSections.length === 0 ? null : (
            <p className="hui-doc-unmatched">
              {labels.duplicateDocSections([...new Set(doc.duplicateSections.map((section: DocSection) => section.key))])}
            </p>
          )}
        </article>
      );
    case "key": {
      const section: DocSection | undefined = doc.sections.get(topic.key);
      return (
        <article className="hui-doc">
          {hasHeading ? (
            <h2 className="hui-doc-heading">
              <code>{topic.key}</code>
              {section?.title === null || section === undefined ? null : <span>{section.title}</span>}
            </h2>
          ) : null}
          {section === undefined || section.markdown === "" ? (
            <p className="hui-doc-none">{labels.noKeyDoc(topic.key)}</p>
          ) : (
            <MarkdownView markdown={section.markdown} />
          )}
        </article>
      );
    }
    default: {
      const unreachable: never = topic;
      throw new TypeError(`Unknown doc topic: ${JSON.stringify(unreachable)}`);
    }
  }
}

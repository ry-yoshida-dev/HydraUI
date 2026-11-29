import type { DocSection } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { MarkdownView } from "./MarkdownView.js";
import type { TopicDocProps } from "./TopicDocProps.js";

/**
 * The explanation of the file or of one of its keys, or a note that there is none.
 *
 * @returns The explanation.
 */
export function TopicDoc({ doc, topic, hasHeading, labels }: TopicDocProps): ReactElement {
  if (topic.kind === "file") {
    return (
      <article className="hui-doc">
        {doc.overview === null ? <p className="hui-doc-none">{labels.noFileDoc}</p> : <MarkdownView markdown={doc.overview} />}
      </article>
    );
  }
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

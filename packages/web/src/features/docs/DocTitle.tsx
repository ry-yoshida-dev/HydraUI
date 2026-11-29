import type { ReactElement } from "react";

import type { DocTitleProps } from "./DocTitleProps.js";

/**
 * One-line name of an explanation for the head of a pane: the key and its title, or the file.
 *
 * @returns The title.
 */
export function DocTitle({ doc, topic, fileName }: DocTitleProps): ReactElement {
  if (topic.kind === "file") {
    return (
      <span className="hui-doc-title">
        <code>{fileName}</code>
      </span>
    );
  }
  const title: string | null = doc.sections.get(topic.key)?.title ?? null;
  return (
    <span className="hui-doc-title" title={title === null ? topic.key : `${topic.key} ${title}`}>
      <code>{topic.key}</code>
      {title === null ? null : <span>{title}</span>}
    </span>
  );
}

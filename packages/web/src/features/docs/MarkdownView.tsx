import DOMPurify from "dompurify";
import { useMemo, type MouseEvent, type ReactElement } from "react";

import { markdownToHtml } from "@/domain/docs/markdownToHtml.js";
import type { MarkdownViewProps } from "./MarkdownViewProps.js";

/**
 * Markdown shown as formatted text, its HTML sanitized: scripts, event handlers and frames are removed, and images keep
 * their `data:` URLs. Links to other pages open in a new tab, so the application stays where it is.
 *
 * @returns The text.
 */
export function MarkdownView({ markdown }: MarkdownViewProps): ReactElement {
  const html: string = useMemo(() => DOMPurify.sanitize(markdownToHtml(markdown)), [markdown]);
  const openOutside = (event: MouseEvent<HTMLDivElement>): void => {
    const link: HTMLAnchorElement | null = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (link === null || !/^https?:/i.test(link.href) || link.getAttribute("href")?.startsWith("#") === true) {
      return;
    }
    event.preventDefault();
    window.open(link.href, "_blank", "noopener,noreferrer");
  };
  return <div className="hui-markdown" onClick={openOutside} dangerouslySetInnerHTML={{ __html: html }} />;
}

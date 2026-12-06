import { useMemo, type MouseEvent, type ReactElement } from "react";

import { isOutsideLink } from "@/domain/docs/docUrls.js";
import { markdownToHtml } from "@/domain/docs/markdownToHtml.js";
import type { MarkdownViewProps } from "./MarkdownViewProps.js";
import { sanitizeDocHtml } from "@/domain/docs/sanitizeDocHtml.js";

/**
 * Markdown shown as formatted text, its HTML sanitized by {@link sanitizeDocHtml}. Links to web pages and mail addresses
 * open in a new tab, so the application stays where it is.
 *
 * @returns The text.
 */
export function MarkdownView({ markdown }: MarkdownViewProps): ReactElement {
  const html: string = useMemo(() => sanitizeDocHtml(markdownToHtml(markdown)), [markdown]);
  const openOutside = (event: MouseEvent<HTMLDivElement>): void => {
    const link: HTMLAnchorElement | null = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (link === null || !isOutsideLink(link.getAttribute("href") ?? "")) {
      return;
    }
    event.preventDefault();
    window.open(link.href, "_blank", "noopener,noreferrer");
  };
  return <div className="hui-markdown" onClick={openOutside} dangerouslySetInnerHTML={{ __html: html }} />;
}

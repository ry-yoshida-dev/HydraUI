import { Marked } from "marked";

const MARKED: Marked = new Marked({ gfm: true, async: false });

/**
 * Convert an explanation written in Markdown, with GitHub's tables, into HTML. The HTML keeps any HTML the text holds,
 * so sanitize it before showing it.
 *
 * @param markdown - The explanation.
 * @returns Its HTML, unsanitized.
 */
export function markdownToHtml(markdown: string): string {
  const html: string | Promise<string> = MARKED.parse(markdown);
  if (typeof html !== "string") {
    throw new TypeError("Markdown must convert synchronously");
  }
  return html;
}

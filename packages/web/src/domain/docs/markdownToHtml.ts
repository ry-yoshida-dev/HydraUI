import { Marked, type Tokens } from "marked";

// Task list boxes are drawn as marks, so the sanitizer can drop every form control.
const MARKED: Marked = new Marked({
  gfm: true,
  async: false,
  renderer: {
    checkbox({ checked }: Tokens.Checkbox): string {
      return `<span class="hui-task" data-checked="${String(checked)}">${checked ? "☑" : "☐"}</span>`;
    },
  },
});

/**
 * Convert an explanation written in Markdown, with GitHub's tables and task lists, into HTML. The HTML keeps any HTML
 * the text holds, so sanitize it before showing it.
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

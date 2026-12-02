import DOMPurify from "dompurify";

// Explanations are text and pictures: nothing that styles the page around them or asks for input is kept.
const FORBIDDEN_TAGS: string[] = ["style", "form", "input", "button", "textarea", "select", "dialog"];
const OUTSIDE_LINK: RegExp = /^(?:https?|mailto):/i;

/**
 * Make the HTML of an explanation safe to show inside the application: scripts, event handlers, frames, styles and
 * form controls are removed, images keep their `data:` URLs, and links other than to web pages and mail addresses
 * lose their target, since a link relative to the explanation's file has no page to open here.
 *
 * @param html - HTML converted from the explanation's Markdown.
 * @returns The sanitized HTML; empty where no DOM is available to sanitize it, as on a server.
 */
export function sanitizeDocHtml(html: string): string {
  if (!DOMPurify.isSupported) {
    return "";
  }
  const fragment: DocumentFragment = DOMPurify.sanitize(html, {
    FORBID_TAGS: FORBIDDEN_TAGS,
    FORBID_ATTR: ["style"],
    RETURN_DOM_FRAGMENT: true,
  });
  for (const link of fragment.querySelectorAll("a[href]")) {
    if (!OUTSIDE_LINK.test(link.getAttribute("href") ?? "")) {
      link.removeAttribute("href");
    }
  }
  const holder: HTMLDivElement = document.createElement("div");
  holder.append(fragment);
  return holder.innerHTML;
}

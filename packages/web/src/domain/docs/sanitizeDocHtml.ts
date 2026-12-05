import DOMPurify from "dompurify";

import { isEmbeddedImage, isOutsideLink } from "./docUrls.js";

// Explanations are text and pictures: nothing that styles the page around them, asks for input or loads media is kept.
const FORBIDDEN_TAGS: readonly string[] = [
  "style",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "dialog",
  "picture",
  "source",
  "video",
  "audio",
  "track",
  "image",
];
const FORBIDDEN_ATTRIBUTES: readonly string[] = ["style", "srcset", "poster", "background"];

/**
 * Make the HTML of an explanation safe to show inside the application: scripts, event handlers, frames, styles, media,
 * form controls, SVG and MathML are removed; images are kept only when carried in the explanation as `data:` URLs, so
 * showing it asks nothing of another server; and links other than to web pages and mail addresses lose their target,
 * since a link relative to the explanation's file has no page to open here.
 *
 * @param html - HTML converted from the explanation's Markdown.
 * @returns The sanitized HTML; empty where no DOM is available to sanitize it, as on a server.
 */
export function sanitizeDocHtml(html: string): string {
  if (!DOMPurify.isSupported) {
    return "";
  }
  const fragment: DocumentFragment = DOMPurify.sanitize(html, {
    // HTML only: SVG and MathML could fetch from other servers, as SVG's feImage does.
    USE_PROFILES: { html: true },
    FORBID_TAGS: [...FORBIDDEN_TAGS],
    FORBID_ATTR: [...FORBIDDEN_ATTRIBUTES],
    RETURN_DOM_FRAGMENT: true,
  });
  for (const link of fragment.querySelectorAll("a[href]")) {
    if (!isOutsideLink(link.getAttribute("href") ?? "")) {
      link.removeAttribute("href");
    }
  }
  for (const image of fragment.querySelectorAll("img")) {
    if (!isEmbeddedImage(image.getAttribute("src") ?? "")) {
      image.remove();
    }
  }
  const holder: HTMLDivElement = document.createElement("div");
  holder.append(fragment);
  return holder.innerHTML;
}

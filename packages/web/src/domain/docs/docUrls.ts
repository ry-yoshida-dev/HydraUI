const OUTSIDE_LINK: RegExp = /^(?:https?|mailto):/i;
const EMBEDDED_IMAGE: RegExp = /^data:image\//i;

/**
 * Whether a link of an explanation leads somewhere that can be opened from the application: a web page or a mail
 * address. A link relative to the explanation's file has no page to open here.
 *
 * @param href - The link's target as written.
 * @returns True for `http:`, `https:` and `mailto:` links.
 */
export function isOutsideLink(href: string): boolean {
  return OUTSIDE_LINK.test(href.trim());
}

/**
 * Whether an image of an explanation is carried in the explanation itself, so that showing it asks nothing of another
 * server, which could learn who reads the explanation and when.
 *
 * @param source - The image's `src` as written.
 * @returns True for `data:image/` URLs.
 */
export function isEmbeddedImage(source: string): boolean {
  return EMBEDDED_IMAGE.test(source.trim());
}

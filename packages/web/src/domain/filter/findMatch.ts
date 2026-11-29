import type { TextMatch } from "./TextMatch.js";

/**
 * Where filter text first appears in a text, ignoring case.
 *
 * @param text - Text searched, such as a key or a file path.
 * @param query - Filter text; blank finds nothing.
 * @returns The match, or undefined when the query is blank or absent.
 */
export function findMatch(text: string, query: string): TextMatch | undefined {
  const needle: string = query.trim().toLowerCase();
  if (needle === "") {
    return undefined;
  }
  const start: number = text.toLowerCase().indexOf(needle);
  return start === -1 ? undefined : { start, end: start + needle.length };
}

/**
 * Whether a text passes a filter: a blank filter passes everything.
 *
 * @param text - Text tested.
 * @param query - Filter text.
 * @returns Whether the text contains the query, ignoring case.
 */
export function passesFilter(text: string, query: string): boolean {
  return query.trim() === "" || findMatch(text, query) !== undefined;
}

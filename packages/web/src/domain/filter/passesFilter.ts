import { findMatch } from "./findMatch.js";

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

import type { ReactElement } from "react";

import { findMatch } from "@/domain/filter/findMatch.js";
import type { TextMatch } from "@/domain/filter/TextMatch.js";
import type { HighlightedProps } from "./HighlightedProps.js";

/**
 * Text with the part a filter matched marked.
 *
 * @returns The text.
 */
export function Highlighted({ text, query }: HighlightedProps): ReactElement {
  const match: TextMatch | undefined = findMatch(text, query);
  if (match === undefined) {
    return <>{text}</>;
  }
  return (
    <>
      {text.slice(0, match.start)}
      <mark className="hui-match">{text.slice(match.start, match.end)}</mark>
      {text.slice(match.end)}
    </>
  );
}

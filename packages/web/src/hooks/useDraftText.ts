import { useState } from "react";

import type { DraftText } from "./DraftText.js";

/**
 * Local text of a field that follows the committed text whenever it changes from outside.
 *
 * @param committed - Text of the value the field holds.
 * @returns The text being typed and its setters.
 */
export function useDraftText(committed: string): DraftText {
  const [draft, setDraft] = useState<{ readonly text: string; readonly committed: string }>({ text: committed, committed });
  if (draft.committed !== committed) {
    setDraft({ text: committed, committed });
  }
  return {
    text: draft.committed === committed ? draft.text : committed,
    setText: (text: string) => setDraft({ text, committed }),
    revert: () => setDraft({ text: committed, committed }),
  };
}

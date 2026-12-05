import { useState } from "react";

import type { AutoSave } from "@/behaviors/saving/AutoSave.js";
import type { DraftChange } from "@/state/DraftChange.js";
import type { DraftChanges } from "./DraftChanges.js";

interface Refusal {
  readonly path: string;
  readonly message: string;
}

/**
 * Changes made to the file shown through its saving. A change the keys cannot take is refused with its reason instead
 * of being saved; the reason of one made in a row is kept for its file until dismissed or another change is made.
 *
 * @param saving - Saving of the file shown.
 * @param path - File shown; undefined while none is.
 * @returns The refusal to tell, and ways to make changes.
 */
export function useDraftChanges(saving: AutoSave, path: string | undefined): DraftChanges {
  const [refusal, setRefusal] = useState<Refusal | undefined>(undefined);
  const change = (draftChange: DraftChange): string | undefined => {
    const message: string | undefined = saving.change(draftChange)?.message;
    setRefusal(message === undefined || path === undefined ? undefined : { path, message });
    return message;
  };
  return {
    refusal: refusal === undefined || refusal.path !== path ? undefined : refusal.message,
    dismissRefusal: () => setRefusal(undefined),
    change,
    add: (draftChange: DraftChange) => saving.change(draftChange)?.message,
  };
}

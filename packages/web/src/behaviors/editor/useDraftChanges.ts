import { useCallback, useMemo, useState } from "react";

import type { AutoSave } from "@/behaviors/saving/AutoSave.js";
import type { DraftChange } from "@/state/DraftChange.js";
import type { DraftChanges } from "./DraftChanges.js";

interface Refusal {
  readonly path: string;
  readonly message: string;
}

/**
 * Changes made to the file shown through its saving. A change the keys cannot take, or one made while no file is
 * shown, is refused with its reason instead of being saved; the reason of one made in a row is kept for its file until
 * dismissed or another change is made.
 *
 * @param saving - Saving of the file shown.
 * @param path - File shown; undefined while none is.
 * @returns The refusal to tell, and ways to make changes; the same object until the refusal or the saving changes.
 */
export function useDraftChanges(saving: AutoSave, path: string | undefined): DraftChanges {
  const [refusal, setRefusal] = useState<Refusal | undefined>(undefined);
  const saveChange = saving.change;
  const change = useCallback(
    (draftChange: DraftChange): string | undefined => {
      const message: string | undefined = saveChange(draftChange)?.message;
      setRefusal(message === undefined || path === undefined ? undefined : { path, message });
      return message;
    },
    [saveChange, path],
  );
  const add = useCallback(
    (draftChange: DraftChange): string | undefined => {
      const message: string | undefined = saveChange(draftChange)?.message;
      if (message === undefined) {
        setRefusal(undefined);
      }
      return message;
    },
    [saveChange],
  );
  const dismissRefusal = useCallback((): void => setRefusal(undefined), []);
  const shownRefusal: string | undefined = refusal === undefined || refusal.path !== path ? undefined : refusal.message;
  return useMemo(() => ({ refusal: shownRefusal, dismissRefusal, change, add }), [shownRefusal, dismissRefusal, change, add]);
}

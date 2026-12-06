import type { FileDraft } from "@hydra-ui/core";
import { useCallback, useMemo } from "react";

import type { CheckedEntry } from "@/domain/deletion/CheckedEntry.js";
import { isCheckPresent } from "@/domain/deletion/isCheckPresent.js";
import type { LevelAddress } from "@/domain/levels/LevelAddress.js";
import type { CheckedRows } from "./CheckedRows.js";
import { useLevelState } from "./useLevelState.js";

const NO_CHECKED: readonly CheckedEntry[] = [];

/**
 * Rows of the level shown checked for deletion, unchecked when another level or file is shown. Checks of rows no
 * longer there, as after an undo removed the key, are dropped, so that the count and the dialog agree.
 *
 * @param address - The level shown.
 * @param draft - Keys of the file as edited; undefined while none are read.
 * @returns The rows checked and ways to change them; the same object until the rows checked change.
 */
export function useCheckedRows(address: LevelAddress, draft: FileDraft | undefined): CheckedRows {
  const [checked, setChecked] = useLevelState<readonly CheckedEntry[]>(address, NO_CHECKED);
  const entries: readonly CheckedEntry[] = useMemo(
    () => (draft === undefined ? NO_CHECKED : checked.filter((entry: CheckedEntry) => isCheckPresent(entry, draft, address.level))),
    [draft, checked, address.level],
  );
  const check = useCallback(
    (entry: CheckedEntry, isChecked: boolean): void => {
      const others: readonly CheckedEntry[] = entries.filter(
        (candidate: CheckedEntry) => candidate.kind !== entry.kind || candidate.key !== entry.key,
      );
      setChecked(isChecked ? [...others, entry] : others);
    },
    [entries, setChecked],
  );
  const clear = useCallback((): void => setChecked(NO_CHECKED), [setChecked]);
  return useMemo(() => ({ entries, check, clear }), [entries, check, clear]);
}

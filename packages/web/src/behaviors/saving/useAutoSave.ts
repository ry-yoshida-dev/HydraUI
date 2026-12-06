import type { ConfigFileContent, FileDraft } from "@hydra-ui/core";
import { useCallback, useMemo, useSyncExternalStore } from "react";

import { draftOf } from "@/state/draftOf.js";
import type { DraftChange } from "@/state/DraftChange.js";
import type { FileSaver } from "@/state/FileSaver.js";
import type { FileSaveState } from "@/state/FileSaveState.js";
import { NoFileShownRefusal } from "@/state/NoFileShownRefusal.js";
import type { AutoSave } from "./AutoSave.js";

const NOTHING_TO_SAVE: FileSaveState = { base: undefined, changes: [], progress: { kind: "idle" } };

/**
 * Saves each change to the file shown as soon as it is made, through a saver kept across the files shown, such as the
 * one of {@link useFileSaver}: changes of a file go on being saved after another file is shown, and a failed save is
 * offered again when its file is shown again.
 *
 * @param saver - Saver of every file shown.
 * @param shown - The file shown, as last read or saved; undefined while none is.
 * @returns The keys with the unsaved changes on top, the progress, and ways to change, retry or drop; the same object
 *   until one of them changes.
 */
export function useAutoSave(saver: FileSaver, shown: ConfigFileContent | undefined): AutoSave {
  const path: string | undefined = shown?.path;
  const getState = useCallback((): FileSaveState => (path === undefined ? NOTHING_TO_SAVE : saver.stateOf(path)), [saver, path]);
  const state: FileSaveState = useSyncExternalStore(saver.subscribe, getState);
  // While changes wait, they are shown on the file they will be saved on, which may be newer than the one read.
  const base: ConfigFileContent | undefined = state.changes.length > 0 && state.base !== undefined ? state.base : shown;
  const draft: FileDraft | undefined = useMemo(
    () => (base === undefined || base.entries === null ? undefined : draftOf(base, state.changes)),
    [base, state.changes],
  );
  const change = useCallback(
    (draftChange: DraftChange): Error | undefined => (shown === undefined ? new NoFileShownRefusal() : saver.change(shown, draftChange)),
    [saver, shown],
  );
  const retry = useCallback((): void => {
    if (path !== undefined) {
      saver.retry(path);
    }
  }, [saver, path]);
  const discard = useCallback((): void => {
    if (path !== undefined) {
      saver.discard(path);
    }
  }, [saver, path]);
  return useMemo(() => ({ draft, progress: state.progress, change, retry, discard }), [draft, state.progress, change, retry, discard]);
}

import type { ConfigFileContent, ConfigSession, FileDraft } from "@hydra-ui/core";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { draftOf } from "@/state/draftOf.js";
import type { DraftChange } from "@/state/DraftChange.js";
import { FileSaver } from "@/state/FileSaver.js";
import type { FileSaveState } from "@/state/FileSaveState.js";
import type { AutoSave } from "./AutoSave.js";
import type { EditRecorder } from "./EditRecorder.js";

const NOTHING_TO_SAVE: FileSaveState = { base: undefined, changes: [], progress: { kind: "idle" } };

/**
 * Saves each change to a config file as soon as it is made, through a {@link FileSaver} kept for the component's
 * lifetime: changes of a file go on being saved after another file is shown, and a failed save is offered again when
 * its file is shown again.
 *
 * @param session - Session connected to the config server.
 * @param shown - The file shown, as last read or saved; undefined while none is.
 * @param recorder - Where saves are reported for undo; none are without it.
 * @returns The keys with the unsaved changes on top, the progress, and ways to change, retry or drop.
 */
export function useAutoSave(session: ConfigSession, shown: ConfigFileContent | undefined, recorder?: EditRecorder): AutoSave {
  const [saver, setSaver] = useState<FileSaver>(() => new FileSaver(session, recorder));
  if (saver.session !== session || saver.recorder !== recorder) {
    setSaver(new FileSaver(session, recorder));
  }
  useEffect(() => saver.start(), [saver]);
  const path: string | undefined = shown?.path;
  const getState = useCallback((): FileSaveState => (path === undefined ? NOTHING_TO_SAVE : saver.stateOf(path)), [saver, path]);
  const state: FileSaveState = useSyncExternalStore(saver.subscribe, getState);
  // While changes wait, they are shown on the file they will be saved on, which may be newer than the one read.
  const base: ConfigFileContent | undefined = state.changes.length > 0 && state.base !== undefined ? state.base : shown;
  const draft: FileDraft | undefined = useMemo(
    () => (base === undefined || base.entries === null ? undefined : draftOf(base.entries, state.changes)),
    [base, state.changes],
  );
  return {
    draft,
    progress: state.progress,
    change: (change: DraftChange): Error | undefined => (shown === undefined ? undefined : saver.change(shown, change)),
    retry: () => {
      if (path !== undefined) {
        saver.retry(path);
      }
    },
    discard: () => {
      if (path !== undefined) {
        saver.discard(path);
      }
    },
  };
}

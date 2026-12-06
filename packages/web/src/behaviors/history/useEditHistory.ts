import type { ConfigSession } from "@hydra-ui/core";
import { useCallback, useMemo, useSyncExternalStore } from "react";

import { useKeptFor } from "@/behaviors/useKeptFor.js";
import { useLatest } from "@/behaviors/useLatest.js";
import { EditHistoryRunner } from "@/state/EditHistoryRunner.js";
import type { EditHistoryState } from "@/state/EditHistoryState.js";
import type { EditHistoryHandle } from "./EditHistoryHandle.js";

/**
 * One history of the saves of every file a panel edits, run by an {@link EditHistoryRunner} kept for the session: see
 * it for how undo and redo restore a file.
 *
 * @param session - Session the files are read and saved through.
 * @param onReveal - Called with the file of each step undone or redone, to show it.
 * @returns The steps, ways to undo and redo, and the recorder to hand to the parts that save; the functions and the
 *   recorder stay the same for the session.
 */
export function useEditHistory(session: ConfigSession, onReveal: (path: string) => void): EditHistoryHandle {
  const reveal = useLatest<(path: string) => void>(onReveal);
  const runner: EditHistoryRunner = useKeptFor(
    session,
    (current: ConfigSession) => new EditHistoryRunner(current, (path: string) => reveal.current(path)),
  );
  const state: EditHistoryState = useSyncExternalStore(runner.subscribeState, runner.getState);
  const undo = useCallback(
    (count: number = 1): void => {
      void runner.undo(count);
    },
    [runner],
  );
  // Takes no count, so that it can be handed to a click handler as it is.
  const redo = useCallback((): void => {
    void runner.redo(1);
  }, [runner]);
  return useMemo(
    () => ({
      undoSteps: state.undoSteps,
      redoSteps: state.redoSteps,
      problem: state.problem,
      undo,
      redo,
      dismissProblem: runner.dismissProblem,
      recorder: runner,
    }),
    [state, undo, redo, runner],
  );
}

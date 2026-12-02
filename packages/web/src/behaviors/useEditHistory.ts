import { FileDraft, type ConfigFileContent, type ConfigSession, type FileEntry, type UnsavableChange } from "@hydra-ui/core";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import { EditHistory } from "@/domain/history/EditHistory.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import type { EditHistoryHandle } from "./EditHistoryHandle.js";
import type { EditRecorder } from "./EditRecorder.js";
import type { HistoryProblem } from "./HistoryProblem.js";

type Direction = "undo" | "redo";

/**
 * One history of the saves of every file a panel edits. Undoing a step saves the file's keys as they were before it,
 * and redoing saves them as they were after. The file is read first: if it is not at the revision the history last
 * left it at, it changed somewhere else and its steps are forgotten instead. Keys and references come back where they
 * were, with their comments; if the edits cannot write the change exactly, as for a reference selecting several
 * options, it is left as it is. Undo and redo run one at a time; each waits for the saves of its file in flight, and
 * other saves of that file wait for it.
 *
 * @param session - Session the files are read and saved through.
 * @param onReveal - Called with the file of each step undone or redone, to show it.
 * @returns The steps, ways to undo and redo, and the recorder to hand to the parts that save.
 */
export function useEditHistory(session: ConfigSession, onReveal: (path: string) => void): EditHistoryHandle {
  const [history, setHistory] = useState<EditHistory>(EditHistory.EMPTY);
  const [problem, setProblem] = useState<HistoryProblem | undefined>(undefined);
  const latest = useRef<EditHistory>(EditHistory.EMPTY);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const inFlight = useRef<Map<string, Set<Promise<unknown>>>>(new Map());
  const restoring = useRef<string | undefined>(undefined);
  const listeners = useRef<Set<() => void>>(new Set());
  const reveal = useRef<(path: string) => void>(onReveal);
  useLayoutEffect(() => {
    reveal.current = onReveal;
  }, [onReveal]);

  const change = useCallback((next: (current: EditHistory) => EditHistory): void => {
    latest.current = next(latest.current);
    setHistory(latest.current);
  }, []);

  const setRestoring = useCallback((path: string | undefined): void => {
    restoring.current = path;
    for (const listener of listeners.current) {
      listener();
    }
  }, []);

  const recorder: EditRecorder = useMemo(
    () => ({
      record: (step: EditStep, baseRevision: string, revision: string) =>
        change((current: EditHistory) => current.withRecorded(step, baseRevision, revision)),
      track: (path: string, save: Promise<unknown>) => {
        const saves: Set<Promise<unknown>> = inFlight.current.get(path) ?? new Set();
        inFlight.current.set(path, saves.add(save));
        const forget = (): void => {
          saves.delete(save);
        };
        save.then(forget, forget);
      },
      isRestoring: (path: string) => restoring.current === path,
      subscribe: (listener: () => void) => {
        listeners.current.add(listener);
        return () => {
          listeners.current.delete(listener);
        };
      },
    }),
    [change],
  );

  const run = useCallback(
    (direction: Direction, count: number): void => {
      setProblem(undefined);
      // Waits for every save in flight, which may add a step, then holds back the saves of the next step's file.
      const claimStep = async (): Promise<EditStep | undefined> => {
        for (;;) {
          await Promise.allSettled([...inFlight.current.values()].flatMap((saves: Set<Promise<unknown>>) => [...saves]));
          const steps: readonly EditStep[] = direction === "undo" ? latest.current.undoSteps : latest.current.redoSteps;
          const step: EditStep | undefined = steps.at(-1);
          if (step === undefined || (inFlight.current.get(step.path)?.size ?? 0) === 0) {
            setRestoring(step?.path);
            return step;
          }
        }
      };
      const move = async (): Promise<boolean> => {
        const step: EditStep | undefined = await claimStep();
        if (step === undefined) {
          return false;
        }
        reveal.current(step.path);
        try {
          const current: ConfigFileContent = await session.readFile(step.path);
          if (current.revision !== latest.current.revisionOf(step.path) || current.entries === null) {
            change((history: EditHistory) => history.withoutFile(step.path));
            setProblem({ kind: "changedElsewhere", path: step.path });
            return false;
          }
          const target: readonly FileEntry[] = direction === "undo" ? step.before : step.after;
          const draft: FileDraft = new FileDraft(current.entries, target);
          const blocking: readonly string[] = keysOf(draft.unsavableChanges);
          if (blocking.length > 0) {
            setProblem({ kind: "cannotRestore", direction, path: step.path, keys: blocking });
            return false;
          }
          const saved: ConfigFileContent =
            draft.edits.length === 0 ? current : await session.editFile(step.path, current.revision, draft.edits);
          change((history: EditHistory) =>
            direction === "undo" ? history.withUndone(step, saved.revision) : history.withRedone(step, saved.revision),
          );
          return true;
        } catch (error: unknown) {
          setProblem({ kind: "failed", direction, message: error instanceof Error ? error.message : String(error) });
          return false;
        } finally {
          setRestoring(undefined);
        }
      };
      queue.current = queue.current.then(async () => {
        for (let moved: number = 0; moved < count; moved++) {
          if (!(await move())) {
            return;
          }
        }
      });
    },
    [session, change, setRestoring],
  );

  return {
    undoSteps: history.undoSteps,
    redoSteps: history.redoSteps,
    problem,
    undo: (count: number = 1) => run("undo", count),
    redo: () => run("redo", 1),
    dismissProblem: () => setProblem(undefined),
    recorder,
  };
}

function keysOf(changes: readonly UnsavableChange[]): readonly string[] {
  return [...new Set(changes.map((change: UnsavableChange) => change.key.join(".")))];
}

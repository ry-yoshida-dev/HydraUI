import { FileDraft, type ConfigFileContent, type ConfigSession, type FileEdit } from "@hydra-ui/core";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import { EditHistory } from "@/domain/history/EditHistory.js";
import type { EditStep } from "@/domain/history/EditStep.js";
import type { EditHistoryHandle } from "./EditHistoryHandle.js";
import type { EditRecorder } from "./EditRecorder.js";
import type { HistoryProblem } from "./HistoryProblem.js";

type Direction = "undo" | "redo";

/**
 * One history of the saves of every file a panel edits. Undoing a step saves the file's keys as they were before it,
 * and redoing saves them as they were after; the file is read first, and if it changed somewhere else since, its steps
 * are forgotten instead. Undo and redo run one at a time, after the saves in flight.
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
  const inFlight = useRef<Set<Promise<unknown>>>(new Set());
  const reveal = useRef<(path: string) => void>(onReveal);
  useLayoutEffect(() => {
    reveal.current = onReveal;
  }, [onReveal]);

  const change = useCallback((next: (current: EditHistory) => EditHistory): void => {
    latest.current = next(latest.current);
    setHistory(latest.current);
  }, []);

  const recorder: EditRecorder = useMemo(
    () => ({
      record: (step: EditStep) => change((current: EditHistory) => current.withRecorded(step)),
      track: (save: Promise<unknown>) => {
        inFlight.current.add(save);
        const forget = (): void => {
          inFlight.current.delete(save);
        };
        save.then(forget, forget);
      },
    }),
    [change],
  );

  const run = useCallback(
    (direction: Direction, count: number): void => {
      setProblem(undefined);
      const move = async (): Promise<boolean> => {
        const steps: readonly EditStep[] = direction === "undo" ? latest.current.undoSteps : latest.current.redoSteps;
        const step: EditStep | undefined = steps.at(-1);
        if (step === undefined) {
          return false;
        }
        reveal.current(step.path);
        try {
          const current: ConfigFileContent = await session.readFile(step.path);
          if (current.revision !== step.revision || current.entries === null) {
            change((history: EditHistory) => history.withoutFile(step.path));
            setProblem({ kind: "changedElsewhere", path: step.path });
            return false;
          }
          const edits: readonly FileEdit[] = new FileDraft(current.entries, direction === "undo" ? step.before : step.after).edits;
          const saved: ConfigFileContent = edits.length === 0 ? current : await session.editFile(step.path, current.revision, edits);
          change((history: EditHistory) =>
            direction === "undo" ? history.withUndone(step, saved.revision) : history.withRedone(step, saved.revision),
          );
          return true;
        } catch (error: unknown) {
          setProblem({ kind: "failed", direction, message: error instanceof Error ? error.message : String(error) });
          return false;
        }
      };
      queue.current = queue.current.then(async () => {
        await Promise.allSettled([...inFlight.current]);
        for (let moved: number = 0; moved < count; moved++) {
          if (!(await move())) {
            return;
          }
        }
      });
    },
    [session, change],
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

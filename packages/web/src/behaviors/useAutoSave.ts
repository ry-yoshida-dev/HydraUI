import { DefaultsListError, FileDraft, type ConfigFileContent, type ConfigSession } from "@hydra-ui/core";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { summarizeEdits } from "@/domain/history/summarizeEdits.js";
import type { AutoSave } from "./AutoSave.js";
import type { AutoSaveState } from "./AutoSaveState.js";
import type { ConfigFileHandle } from "./ConfigFileHandle.js";
import type { DraftChange } from "./DraftChange.js";
import type { EditRecorder } from "./EditRecorder.js";

interface PendingChanges {
  readonly path: string;
  readonly changes: readonly DraftChange[];
  readonly state: AutoSaveState;
}

const IDLE: AutoSaveState = { kind: "idle" };
const NO_SUBSCRIPTION = (): (() => void) => () => undefined;

/**
 * Saves each change to a config file as soon as it is made. One save is sent at a time; changes made meanwhile are
 * kept and sent together once it is done, on top of the file as saved. A failed save keeps its changes shown until
 * they are tried again or dropped. Each save is reported to the recorder, if any, to be undone later, and none is sent
 * while the recorder undoes or redoes a change of the file; the changes are then sent on top of the file it saved.
 *
 * @param session - Session connected to the config server.
 * @param file - The file being edited, replaced with each saved content.
 * @param recorder - Where saves are reported for undo; none are without it.
 * @returns The keys with the unsaved changes on top, the progress, and ways to change, retry or drop.
 */
export function useAutoSave(session: ConfigSession, file: ConfigFileHandle, recorder?: EditRecorder): AutoSave {
  const content: ConfigFileContent | undefined = file.state.kind === "loaded" ? file.state.content : undefined;
  const [pending, setPending] = useState<PendingChanges | undefined>(undefined);
  const isSaving = useRef<boolean>(false);
  const replace = file.replace;
  const isRestoring: boolean = useSyncExternalStore(
    recorder?.subscribe ?? NO_SUBSCRIPTION,
    () => content !== undefined && recorder?.isRestoring(content.path) === true,
  );
  const own: PendingChanges | undefined = pending !== undefined && pending.path === content?.path ? pending : undefined;
  const draft: FileDraft | undefined =
    content === undefined || content.entries === null ? undefined : applyChanges(new FileDraft(content.entries), own?.changes ?? []);

  useEffect(() => {
    if (
      content === undefined ||
      content.entries === null ||
      own === undefined ||
      own.state.kind !== "idle" ||
      isSaving.current ||
      isRestoring
    ) {
      return;
    }
    const count: number = own.changes.length;
    const edited: FileDraft = applyChanges(new FileDraft(content.entries), own.changes);
    const dropSent = (previous: PendingChanges | undefined): PendingChanges | undefined => {
      if (previous?.path !== content.path) {
        return previous;
      }
      const rest: readonly DraftChange[] = previous.changes.slice(count);
      return rest.length === 0 ? undefined : { ...previous, changes: rest };
    };
    if (edited.changeCount === 0) {
      setPending(dropSent);
      return;
    }
    isSaving.current = true;
    setPending((previous: PendingChanges | undefined) => (previous === undefined ? previous : { ...previous, state: { kind: "saving" } }));
    const save: Promise<void> = session.editFile(content.path, content.revision, edited.edits).then(
      (saved: ConfigFileContent) => {
        isSaving.current = false;
        if (saved.entries !== null && content.entries !== null) {
          recorder?.record(
            {
              path: saved.path,
              before: content.entries,
              after: saved.entries,
              summary: summarizeEdits(content.entries, saved.entries, edited.edits),
            },
            content.revision,
            saved.revision,
          );
        }
        replace(saved);
        setPending((previous: PendingChanges | undefined) => {
          const rest: PendingChanges | undefined = dropSent(previous);
          return rest === undefined || rest.path !== saved.path ? rest : { ...rest, state: IDLE };
        });
      },
      (error: unknown) => {
        isSaving.current = false;
        const message: string = error instanceof Error ? error.message : String(error);
        setPending((previous: PendingChanges | undefined) =>
          previous?.path === content.path ? { ...previous, state: { kind: "failed", message } } : previous,
        );
      },
    );
    recorder?.track(content.path, save);
  }, [session, replace, content, own, recorder, isRestoring]);

  return {
    draft,
    state: own?.state ?? IDLE,
    change: (change: DraftChange): Error | undefined => {
      if (content === undefined) {
        return undefined;
      }
      if (draft !== undefined) {
        try {
          change(draft);
        } catch (error: unknown) {
          if (isRefusal(error)) {
            return error;
          }
          throw error;
        }
      }
      setPending((previous: PendingChanges | undefined) =>
        previous?.path === content.path
          ? { ...previous, changes: [...previous.changes, change] }
          : { path: content.path, changes: [change], state: IDLE },
      );
      return undefined;
    },
    retry: () => setPending((previous: PendingChanges | undefined) => (previous === undefined ? previous : { ...previous, state: IDLE })),
    discard: () => {
      if (!isSaving.current) {
        setPending(undefined);
      }
    },
  };
}

// A change made on content that has since been replaced may no longer fit, as when its key was deleted elsewhere.
function applyChanges(draft: FileDraft, changes: readonly DraftChange[]): FileDraft {
  return changes.reduce((current: FileDraft, change: DraftChange) => {
    try {
      return change(current);
    } catch (error: unknown) {
      if (isRefusal(error)) {
        return current;
      }
      throw error;
    }
  }, draft);
}

// Errors a draft throws for a change the keys cannot take, as opposed to faults of the program.
function isRefusal(error: unknown): error is Error {
  return error instanceof RangeError || error instanceof TypeError || error instanceof DefaultsListError;
}

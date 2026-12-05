import { FileDraft, type ConfigFileContent, type FileEntry, type Unsubscribe } from "@hydra-ui/core";

import type { EditRecorder } from "./EditRecorder.js";
import { summarizeEdits } from "@/domain/history/summarizeEdits.js";
import type { DraftChange } from "./DraftChange.js";
import { draftOf, isRefusal } from "./draftOf.js";
import type { FileSaveState } from "./FileSaveState.js";
import type { SaveProgress } from "./SaveProgress.js";
import type { SaveTarget } from "./SaveTarget.js";

interface Sending {
  /** Number of the entry's first changes the save sends. */
  readonly count: number;
}

interface Entry {
  base: ConfigFileContent;
  changes: readonly DraftChange[];
  sending: Sending | undefined;
  failure: string | undefined;
  isSaved: boolean;
}

const IDLE: SaveProgress = { kind: "idle" };
const SAVING: SaveProgress = { kind: "saving" };
const SAVED: SaveProgress = { kind: "saved" };
const NO_CHANGES: readonly DraftChange[] = [];

/**
 * Saves each change to a config file as soon as it is made, for any number of files at once, so that changes made to
 * one file keep being saved while another is shown. Each file has one save in flight at a time; changes made meanwhile
 * wait and are sent together once it is done, on top of the file as saved. A failed save keeps its changes until they
 * are sent again or dropped, whichever file is shown meanwhile. Each save is reported to the recorder, if any, to be
 * undone later; while the recorder undoes or redoes a change of a file, none of that file is sent, and the changes are
 * then sent on top of the file it saved.
 *
 * Call {@link FileSaver.start} with the recorder to follow the session's saves and the recorder's undo and redo, and
 * the function it returns to stop; starting again with another recorder keeps the changes waiting.
 */
export class FileSaver {
  private readonly entries: Map<string, Entry> = new Map();
  // Paths with a save in flight, including saves whose changes were dropped since; a file has one at a time.
  private readonly inFlight: Set<string> = new Set();
  private readonly states: Map<string, FileSaveState> = new Map();
  private readonly listeners: Set<() => void> = new Set();
  private recorder: EditRecorder | undefined = undefined;

  /**
   * @param session - Session the files are saved through.
   */
  constructor(readonly session: SaveTarget) {}

  /**
   * Follow the files the session saves, so that changes waiting are sent on top of them, and the undo and redo of the
   * recorder, so that a file's changes wait for them.
   *
   * @param recorder - Where saves are reported for undo; none are without it.
   * @returns A function stopping it.
   */
  start(recorder: EditRecorder | undefined): Unsubscribe {
    this.recorder = recorder;
    const unsubscribeSaves: Unsubscribe = this.session.subscribeFileSaves((content: ConfigFileContent) => this.follow(content));
    const unsubscribeRecorder: Unsubscribe = recorder?.subscribe(() => this.sendAll()) ?? noop;
    // Changes held back while the previous recorder restored their file are sent now.
    this.sendAll();
    // Saves still in flight once stopped are reported to the recorder all the same.
    return () => {
      unsubscribeSaves();
      unsubscribeRecorder();
    };
  }

  /**
   * Be told whenever the state of a file changes.
   *
   * @param listener - Called after each change.
   * @returns A function removing the listener.
   */
  readonly subscribe = (listener: () => void): Unsubscribe => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /**
   * Changes of a file not saved yet and the progress of saving them; the same object until they change.
   *
   * @param path - The file.
   * @returns The state.
   */
  stateOf(path: string): FileSaveState {
    const cached: FileSaveState | undefined = this.states.get(path);
    if (cached !== undefined) {
      return cached;
    }
    const entry: Entry | undefined = this.entries.get(path);
    const state: FileSaveState = {
      base: entry?.base,
      changes: entry?.changes ?? NO_CHANGES,
      progress: this.progressOf(path, entry),
    };
    this.states.set(path, state);
    return state;
  }

  /**
   * Make a change to a file and save it. A change the keys cannot take, such as a value of the wrong type, a key
   * already there or a reference in a `defaults` key that is not a list, is refused and nothing is saved.
   *
   * @param shown - The file as shown, which the change is made on unless changes of it are still waiting.
   * @param change - The change.
   * @returns The error refusing the change, or undefined once it is made.
   */
  change(shown: ConfigFileContent, change: DraftChange): Error | undefined {
    const current: Entry | undefined = this.entries.get(shown.path);
    const entry: Entry =
      current !== undefined && (current.changes.length > 0 || current.sending !== undefined || current.failure !== undefined)
        ? current
        : { base: shown, changes: NO_CHANGES, sending: undefined, failure: undefined, isSaved: false };
    try {
      // A file shown that is not a mapping of keys takes no change, even while changes of the one before it wait.
      FileDraft.of(shown);
      change(draftOf(entry.base, entry.changes));
    } catch (error: unknown) {
      if (isRefusal(error)) {
        return error;
      }
      throw error;
    }
    entry.changes = [...entry.changes, change];
    entry.isSaved = false;
    this.entries.set(shown.path, entry);
    this.send(shown.path);
    this.changed(shown.path);
    return undefined;
  }

  /**
   * Send the changes of a file again after a failed save.
   *
   * @param path - The file.
   */
  retry(path: string): void {
    const entry: Entry | undefined = this.entries.get(path);
    if (entry?.failure === undefined) {
      return;
    }
    entry.failure = undefined;
    this.send(path);
    this.changed(path);
  }

  /**
   * Drop the changes of a file not saved yet. A save already in flight cannot be called back: if it is saved, it is
   * still reported to the recorder, and shown as the file now holds it, but its changes are not sent again and a failure
   * of it is not reported.
   *
   * @param path - The file.
   */
  discard(path: string): void {
    if (this.entries.delete(path)) {
      this.changed(path);
    }
  }

  private progressOf(path: string, entry: Entry | undefined): SaveProgress {
    if (entry?.failure !== undefined) {
      return { kind: "failed", message: entry.failure };
    }
    if (this.inFlight.has(path) || (entry !== undefined && entry.changes.length > 0)) {
      return SAVING;
    }
    return entry?.isSaved === true ? SAVED : IDLE;
  }

  // A save made elsewhere, such as an undo, becomes what the changes waiting are made on; a save of the file's own
  // changes is taken up when it answers.
  private follow(content: ConfigFileContent): void {
    const entry: Entry | undefined = this.entries.get(content.path);
    if (entry === undefined || entry.sending !== undefined) {
      return;
    }
    entry.base = content;
    this.changed(content.path);
  }

  private sendAll(): void {
    for (const path of this.entries.keys()) {
      this.send(path);
    }
  }

  private send(path: string): void {
    const entry: Entry | undefined = this.entries.get(path);
    const base: ConfigFileContent | undefined = entry?.base;
    if (
      entry === undefined ||
      base === undefined ||
      base.entries === null ||
      entry.changes.length === 0 ||
      entry.failure !== undefined ||
      this.inFlight.has(path) ||
      this.recorder?.isRestoring(path) === true
    ) {
      return;
    }
    const before: readonly FileEntry[] = base.entries;
    const edited: FileDraft = draftOf(base, entry.changes);
    if (edited.changeCount === 0) {
      // The changes cancel out, as a value set back to what it was: nothing is left to save.
      entry.changes = NO_CHANGES;
      this.changed(path);
      return;
    }
    const sending: Sending = { count: entry.changes.length };
    entry.sending = sending;
    this.inFlight.add(path);
    const isOwn = (): Entry | undefined => {
      const current: Entry | undefined = this.entries.get(path);
      return current?.sending === sending ? current : undefined;
    };
    const save: Promise<void> = this.session.editFile(path, base.revision, edited.edits).then(
      (saved: ConfigFileContent) => {
        this.inFlight.delete(path);
        if (saved.entries !== null) {
          this.recorder?.record(
            { path, before, after: saved.entries, summary: summarizeEdits(before, saved.entries, edited.edits) },
            base.revision,
            saved.revision,
          );
        }
        const own: Entry | undefined = isOwn();
        if (own !== undefined) {
          own.base = saved;
          own.changes = own.changes.slice(sending.count);
          own.sending = undefined;
          own.isSaved = own.changes.length === 0;
        }
        this.send(path);
        this.changed(path);
      },
      (error: unknown) => {
        this.inFlight.delete(path);
        const own: Entry | undefined = isOwn();
        if (own !== undefined) {
          own.sending = undefined;
          own.failure = error instanceof Error ? error.message : String(error);
        }
        this.send(path);
        this.changed(path);
      },
    );
    this.recorder?.track(path, save);
    this.changed(path);
  }

  private changed(path: string): void {
    this.states.delete(path);
    for (const listener of this.listeners) {
      listener();
    }
  }
}

function noop(): void {
  // Nothing to stop without a recorder.
}

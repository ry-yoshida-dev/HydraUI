import { FileDraft, type ConfigFileContent, type FileEntry, type Unsubscribe } from "@hydra-ui/core";

import type { EditRecorder } from "./EditRecorder.js";
import { summarizeEdits } from "@/domain/history/summarizeEdits.js";
import type { DraftChange } from "./DraftChange.js";
import { draftOf } from "./draftOf.js";
import { isRefusal } from "./isRefusal.js";
import type { FileSaveState } from "./FileSaveState.js";
import type { SaveProgress } from "./SaveProgress.js";
import type { SaveTarget } from "./SaveTarget.js";

/**
 * Where saving the changes of a file stands: no save in flight and none failed, one save in flight sending the first
 * `count` changes (none once they were dropped), the last save failed, or every change saved.
 */
type EntryState =
  | { readonly kind: "idle" }
  | { readonly kind: "sending"; readonly count: number }
  | { readonly kind: "failed"; readonly message: string }
  | { readonly kind: "saved" };

interface Entry {
  base: ConfigFileContent;
  changes: readonly DraftChange[];
  state: EntryState;
}

const IDLE_ENTRY: EntryState = { kind: "idle" };
const SAVED_ENTRY: EntryState = { kind: "saved" };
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
  private readonly states: Map<string, FileSaveState> = new Map();
  private readonly listeners: Set<() => void> = new Set();
  private recorder: EditRecorder | undefined = undefined;

  /**
   * @param session - Session the files are saved through.
   * @param onFault - Told of a fault of the program once a save answered, such as a listener throwing; the saver's
   *   state is already up to date by then. Thrown again outside the save unless given.
   */
  constructor(
    private readonly session: SaveTarget,
    private readonly onFault: (error: unknown) => void = throwLater,
  ) {}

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
      progress: entry === undefined ? IDLE : progressOf(entry),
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
      current !== undefined && (current.changes.length > 0 || current.state.kind === "sending" || current.state.kind === "failed")
        ? current
        : { base: shown, changes: NO_CHANGES, state: IDLE_ENTRY };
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
    if (entry.state.kind === "saved") {
      entry.state = IDLE_ENTRY;
    }
    this.entries.set(shown.path, entry);
    this.send(shown.path);
    this.changed(shown.path);
    return undefined;
  }

  /**
   * Send the changes of a file again after a failed save; nothing happens unless its last save failed.
   *
   * @param path - The file.
   */
  retry(path: string): void {
    const entry: Entry | undefined = this.entries.get(path);
    if (entry?.state.kind !== "failed") {
      return;
    }
    entry.state = IDLE_ENTRY;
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
    const entry: Entry | undefined = this.entries.get(path);
    if (entry === undefined) {
      return;
    }
    if (entry.state.kind === "sending") {
      // The file keeps its one save in flight, now sending none of the changes kept.
      entry.changes = NO_CHANGES;
      entry.state = { kind: "sending", count: 0 };
    } else {
      this.entries.delete(path);
    }
    this.changed(path);
  }

  // A save made elsewhere, such as an undo, becomes what the changes waiting are made on; a save of the file's own
  // changes is taken up when it answers.
  private follow(content: ConfigFileContent): void {
    const entry: Entry | undefined = this.entries.get(content.path);
    if (entry === undefined || entry.state.kind === "sending") {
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
    if (
      entry === undefined ||
      entry.state.kind === "sending" ||
      entry.state.kind === "failed" ||
      entry.changes.length === 0 ||
      this.recorder?.isRestoring(path) === true
    ) {
      return;
    }
    const base: ConfigFileContent = entry.base;
    if (base.entries === null) {
      return;
    }
    const before: readonly FileEntry[] = base.entries;
    const edited: FileDraft = draftOf(base, entry.changes);
    if (edited.changeCount === 0) {
      // The changes cancel out, as a value set back to what it was: nothing is left to save.
      entry.changes = NO_CHANGES;
      this.forgetIfEmpty(path, entry);
      this.changed(path);
      return;
    }
    entry.state = { kind: "sending", count: entry.changes.length };
    // The entry stays in place while its save is in flight, so the answer is always the entry's own.
    const answered = (): number => {
      const state: EntryState = entry.state;
      return state.kind === "sending" ? state.count : 0;
    };
    const save: Promise<void> = this.session.editFile(path, base.revision, edited.edits).then(
      (saved: ConfigFileContent) => {
        const count: number = answered();
        entry.base = saved;
        entry.changes = entry.changes.slice(count);
        entry.state = count > 0 && entry.changes.length === 0 ? SAVED_ENTRY : IDLE_ENTRY;
        this.forgetIfEmpty(path, entry);
        // The state is up to date before anything else runs, so that a fault below cannot leave the file stuck.
        try {
          if (saved.entries !== null) {
            this.recorder?.record(
              { path, before, after: saved.entries, summary: summarizeEdits(before, saved.entries, edited.edits) },
              base.revision,
              saved.revision,
            );
          }
        } finally {
          this.send(path);
          this.changed(path);
        }
      },
      (error: unknown) => {
        const count: number = answered();
        // A failure of a save whose changes were dropped is not reported.
        entry.state = count > 0 ? { kind: "failed", message: error instanceof Error ? error.message : String(error) } : IDLE_ENTRY;
        this.forgetIfEmpty(path, entry);
        this.send(path);
        this.changed(path);
      },
    );
    this.recorder?.track(path, save);
    save.catch(this.onFault);
    this.changed(path);
  }

  // A file left with nothing to send, nothing in flight and nothing to report has no entry.
  private forgetIfEmpty(path: string, entry: Entry): void {
    if (entry.changes.length === 0 && entry.state.kind === "idle" && this.entries.get(path) === entry) {
      this.entries.delete(path);
    }
  }

  private changed(path: string): void {
    this.states.delete(path);
    for (const listener of this.listeners) {
      listener();
    }
  }
}

function progressOf(entry: Entry): SaveProgress {
  const state: EntryState = entry.state;
  switch (state.kind) {
    case "idle":
      return entry.changes.length > 0 ? SAVING : IDLE;
    case "sending":
      return SAVING;
    case "failed":
      return { kind: "failed", message: state.message };
    case "saved":
      return SAVED;
    default: {
      const unreachable: never = state;
      throw new TypeError(`Unknown save state: ${JSON.stringify(unreachable)}`);
    }
  }
}

function throwLater(error: unknown): void {
  // Thrown outside the promise so that it reaches the page's handling of uncaught errors.
  setTimeout(() => {
    throw error;
  });
}

function noop(): void {
  // Nothing to stop without a recorder.
}

import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { FileEdit } from "../content/FileEdit.js";
import { withLayouts } from "../content/withLayouts.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";
import { EMPTY_SELECTION, type ConfigSelection } from "../document/ConfigSelection.js";
import { groupSectionPath } from "../document/groupSectionPath.js";
import { selectionEquals } from "../document/selectionEquals.js";
import { ListenerSet } from "../event/ListenerSet.js";
import type { Unsubscribe } from "../event/Unsubscribe.js";
import { isFiniteJson } from "../json/isFiniteJson.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ClientMessage } from "../protocol/ClientMessage.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import type { ConfigTransport } from "../transport/ConfigTransport.js";
import type { ConnectionState } from "../transport/ConnectionState.js";
import { FileEditError } from "./FileEditError.js";
import { FileReadError } from "./FileReadError.js";
import { IDLE_REQUEST } from "./RequestState.js";
import type { SessionSnapshot } from "./SessionSnapshot.js";

/**
 * Editing session of one config server: holds the edits and asks the server to compose them as they change.
 *
 * Only the answer to the latest request is taken, so fast edits never show an outdated composition. Edits made while
 * disconnected are composed when the server is back. Config files are read and edited on request, apart from the edits:
 * saving a file composes the selection again, so the document shows what the file now holds.
 */
export class ConfigSession {
  private readonly listeners: ListenerSet<SessionSnapshot> = new ListenerSet();
  private readonly fileChangeListeners: ListenerSet<readonly string[]> = new ListenerSet();
  private readonly fileSaveListeners: ListenerSet<ConfigFileContent> = new ListenerSet();
  private snapshot: SessionSnapshot;
  private nextRequestId: number = 1;
  private awaitedComposeId: number | undefined;
  private isOpened: boolean = false;
  private readonly fileRequests: Map<number, PendingFileRequest> = new Map();
  /** Request ids of edits whose caller stopped waiting; a late answer still counts as a save. */
  private readonly abandonedEdits: Set<number> = new Set();

  /**
   * @param transport - Channel to the server; the session opens and closes it.
   */
  constructor(private readonly transport: ConfigTransport) {
    this.snapshot = {
      connection: { kind: "connecting" },
      document: undefined,
      selection: EMPTY_SELECTION,
      composition: IDLE_REQUEST,
      protocolError: undefined,
    };
  }

  /** Current state; the same object until the next change. */
  getSnapshot(): SessionSnapshot {
    return this.snapshot;
  }

  /**
   * Be notified of every change.
   *
   * @param listener - Called with the new snapshot.
   * @returns A function removing the listener.
   */
  subscribe(listener: (snapshot: SessionSnapshot) => void): Unsubscribe {
    return this.listeners.add(listener);
  }

  /**
   * Be notified when YAML files are added, removed or changed by another client or another program. The selection is
   * composed again by itself; files shown should be read again.
   *
   * @param listener - Called with the paths, relative to the config directory.
   * @returns A function removing the listener.
   */
  subscribeFileChanges(listener: (paths: readonly string[]) => void): Unsubscribe {
    return this.fileChangeListeners.add(listener);
  }

  /**
   * Be notified of each file saved through this session, so that every part showing the file can show it as saved,
   * whichever part saved it. A save whose caller stopped waiting is heard of too, when the server answers that it saved.
   * A listener that throws does not undo or fail the save.
   *
   * @param listener - Called with the file as saved.
   * @returns A function removing the listener.
   */
  subscribeFileSaves(listener: (content: ConfigFileContent) => void): Unsubscribe {
    return this.fileSaveListeners.add(listener);
  }

  /** Connect to the server; calls while open do nothing. */
  open(): void {
    if (this.isOpened) {
      return;
    }
    this.isOpened = true;
    this.transport.open({
      onMessage: (message: ServerMessage) => this.receive(message),
      onStateChange: (state: ConnectionState) => this.changeConnection(state),
      onProtocolError: (error: Error) => this.update({ protocolError: error.message }),
    });
  }

  /**
   * Disconnect; {@link ConfigSession.open} connects again with the edits kept. Requests still awaiting an answer are
   * dropped, and file reads and edits in flight fail.
   */
  close(): void {
    if (!this.isOpened) {
      return;
    }
    this.isOpened = false;
    this.transport.close();
    this.rejectFileRequests("The session was closed before the server answered");
    this.awaitedComposeId = undefined;
    this.update({ composition: IDLE_REQUEST });
  }

  /**
   * Choose an option of a config group.
   *
   * @param path - Group path.
   * @param option - Option to choose; null removes the group.
   */
  selectGroup(path: string, option: string | null): void {
    this.edit({ ...this.snapshot.selection, groups: { ...this.snapshot.selection.groups, [path]: option } });
  }

  /**
   * Return a config group to the option of the defaults list.
   *
   * @param path - Group path.
   */
  resetGroup(path: string): void {
    this.edit({ ...this.snapshot.selection, groups: without(this.snapshot.selection.groups, path) });
  }

  /**
   * Set a config value.
   *
   * @param path - Dotted config path.
   * @param value - New value; any JSON value, such as a string holding an interpolation, as a command line takes.
   * @throws {@link RangeError} If the path is empty or a number in the value is not finite, which JSON cannot send.
   */
  setValue(path: string, value: JsonValue): void {
    if (path === "") {
      throw new RangeError("A config path is required");
    }
    if (!isFiniteJson(value)) {
      throw new RangeError(`${path} must hold finite numbers only`);
    }
    this.edit({ ...this.snapshot.selection, values: { ...this.snapshot.selection.values, [path]: value } });
  }

  /**
   * Return a config value to its default.
   *
   * @param path - Dotted config path.
   */
  resetValue(path: string): void {
    this.edit({ ...this.snapshot.selection, values: without(this.snapshot.selection.values, path) });
  }

  /**
   * Return every value under a section, and every group whose option is merged there, to its default.
   *
   * @param path - Dotted section path; the empty path is the whole config.
   */
  resetSection(path: string): void {
    const isInside = (candidate: string): boolean => path === "" || candidate === path || candidate.startsWith(`${path}.`);
    const { groups, values } = this.snapshot.selection;
    this.edit({
      groups: Object.fromEntries(Object.entries(groups).filter(([key]: [string, string | null]) => !isInside(groupSectionPath(key)))),
      values: Object.fromEntries(Object.entries(values).filter(([key]: [string, JsonValue]) => !isInside(key))),
    });
  }

  /** Return every group and value to its default. */
  resetAll(): void {
    this.edit(EMPTY_SELECTION);
  }

  /**
   * Read a YAML file of the config directory.
   *
   * @param path - Path relative to the config directory, as the document's files list it.
   * @returns The file's text and keys.
   * @throws {@link FileReadError} If not connected, the server cannot read the file, or the connection is lost first.
   */
  readFile(path: string): Promise<ConfigFileContent> {
    if (path === "") {
      return Promise.reject(new FileReadError("A file path is required"));
    }
    const requestId: number = this.nextRequestId++;
    return this.requestFile({ type: "read", requestId, path }, (message: string) => new FileReadError(message));
  }

  /**
   * Edit a YAML file of the config directory and save it, then compose the selection again with the saved file.
   *
   * @param path - Path relative to the config directory, as the document's files list it.
   * @param revision - Revision of the content the edits were made on.
   * @param edits - Edits to save, in order; a draft's edits.
   * @param signal - Stops waiting for the answer when aborted. The server may still save the edits; if it does,
   *   {@link ConfigSession.subscribeFileSaves} listeners hear of the file as saved.
   * @returns The file as saved, also passed to {@link ConfigSession.subscribeFileSaves} listeners.
   * @throws {@link FileEditError} If not connected, the server refuses the edits or the file changed since it was read,
   *   the connection is lost first, or the signal is aborted first.
   */
  async editFile(path: string, revision: string, edits: readonly FileEdit[], signal?: AbortSignal): Promise<ConfigFileContent> {
    if (path === "" || edits.length === 0) {
      throw new FileEditError("A file path and at least one edit are required");
    }
    if (signal?.aborted === true) {
      throw new FileEditError("Saving was cancelled");
    }
    const requestId: number = this.nextRequestId++;
    const answer: Promise<ConfigFileContent> = this.requestFile(
      { type: "edit", requestId, path, revision, edits },
      (message: string) => new FileEditError(message),
    );
    const abandon = (): void => {
      const pending: PendingFileRequest | undefined = this.fileRequests.get(requestId);
      if (pending !== undefined) {
        this.fileRequests.delete(requestId);
        this.abandonedEdits.add(requestId);
        pending.reject("Saving was cancelled");
      }
    };
    signal?.addEventListener("abort", abandon, { once: true });
    try {
      const saved: ConfigFileContent = await answer;
      this.compose();
      this.fileSaveListeners.notify(saved);
      return saved;
    } finally {
      signal?.removeEventListener("abort", abandon);
    }
  }

  private requestFile(message: ClientMessage, failure: (message: string) => Error): Promise<ConfigFileContent> {
    if (!this.transport.send(message)) {
      return Promise.reject(failure("Not connected to the config server"));
    }
    return new Promise<ConfigFileContent>((resolve: (content: ConfigFileContent) => void, reject: (error: Error) => void) => {
      this.fileRequests.set(message.requestId, { resolve, reject: (reason: string) => reject(failure(reason)) });
    });
  }

  private edit(selection: ConfigSelection): void {
    this.update({ selection });
    this.compose();
  }

  private compose(): void {
    const requestId: number = this.nextRequestId++;
    this.awaitedComposeId = requestId;
    this.update({ composition: { kind: "pending" } });
    this.transport.send({ type: "compose", requestId, selection: this.snapshot.selection });
  }

  private receive(message: ServerMessage): void {
    switch (message.type) {
      case "composed":
        this.receiveComposed(message.requestId, message.document);
        return;
      case "file": {
        const content: ConfigFileContent = {
          path: message.path,
          text: message.text,
          revision: message.revision,
          entries: message.entries === null ? null : withLayouts(message.entries, message.text),
          editScope: message.editScope,
          doc: message.doc,
        };
        this.fileRequests.get(message.requestId)?.resolve(content);
        this.fileRequests.delete(message.requestId);
        if (this.abandonedEdits.delete(message.requestId)) {
          this.compose();
          this.fileSaveListeners.notify(content);
        }
        return;
      }
      case "changed":
        this.compose();
        this.fileChangeListeners.notify(message.paths);
        return;
      case "failed":
        this.receiveFailure(message.requestId, message.message);
        return;
      default: {
        const unreachable: never = message;
        throw new TypeError(`Unknown message: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  private receiveComposed(requestId: number | null, document: ConfigDocument): void {
    if (requestId !== null) {
      if (requestId === this.awaitedComposeId) {
        this.awaitedComposeId = undefined;
        this.update({ document, selection: document.selection, composition: IDLE_REQUEST });
      }
      return;
    }
    // The config a client is greeted with on connect; edits made before, as while the server was away, are composed again.
    const isEditing: boolean =
      this.awaitedComposeId !== undefined ||
      (this.snapshot.document !== undefined && !selectionEquals(this.snapshot.selection, document.selection));
    if (isEditing) {
      this.compose();
    } else {
      this.update({ document, selection: document.selection, composition: IDLE_REQUEST });
    }
  }

  private receiveFailure(requestId: number | null, message: string): void {
    const fileRequest: PendingFileRequest | undefined = requestId === null ? undefined : this.fileRequests.get(requestId);
    if (requestId !== null) {
      this.abandonedEdits.delete(requestId);
    }
    if (requestId !== null && fileRequest !== undefined) {
      this.fileRequests.delete(requestId);
      fileRequest.reject(message);
    } else if (requestId === null) {
      this.update({ protocolError: message });
    } else if (requestId === this.awaitedComposeId) {
      this.awaitedComposeId = undefined;
      this.update({ composition: { kind: "failed", message } });
    }
  }

  private changeConnection(connection: ConnectionState): void {
    if (connection.kind === "closed") {
      this.rejectFileRequests("The connection was lost before the server answered");
    }
    this.update({ connection });
  }

  private rejectFileRequests(reason: string): void {
    const pending: PendingFileRequest[] = [...this.fileRequests.values()];
    this.fileRequests.clear();
    this.abandonedEdits.clear();
    for (const fileRequest of pending) {
      fileRequest.reject(reason);
    }
  }

  private update(changes: Partial<SessionSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    this.listeners.notify(this.snapshot);
  }
}

function without<TValue>(record: Readonly<Record<string, TValue>>, key: string): Readonly<Record<string, TValue>> {
  return Object.fromEntries(Object.entries(record).filter(([candidate]: [string, TValue]) => candidate !== key));
}

interface PendingFileRequest {
  readonly resolve: (content: ConfigFileContent) => void;
  readonly reject: (message: string) => void;
}

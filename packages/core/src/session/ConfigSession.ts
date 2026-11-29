import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { FileEdit } from "../content/FileEdit.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";
import { EMPTY_SELECTION, type ConfigSelection } from "../document/ConfigSelection.js";
import { composesAlike } from "../document/composesAlike.js";
import { groupSectionPath } from "../document/groupSectionPath.js";
import { selectionEquals } from "../document/selectionEquals.js";
import { ListenerSet } from "../event/ListenerSet.js";
import type { Unsubscribe } from "../event/Unsubscribe.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ClientMessage } from "../protocol/ClientMessage.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import type { ConfigTransport } from "../transport/ConfigTransport.js";
import type { ConnectionState } from "../transport/ConnectionState.js";
import type { ConfigSessionOptions } from "./ConfigSessionOptions.js";
import { FileEditError } from "./FileEditError.js";
import { FileReadError } from "./FileReadError.js";
import { IDLE_REQUEST } from "./RequestState.js";
import type { SessionSnapshot } from "./SessionSnapshot.js";

/**
 * Editing session of one config server: holds the edits, asks the server to compose them as they change and applies
 * them on request (or at once in live mode).
 *
 * Only the answer to the latest request is taken, so fast edits never show an outdated composition. Edits made while
 * disconnected are composed when the server is back. Config files are read and edited on request, apart from the edits:
 * saving a file composes the selection again, so the draft shows what the file now holds.
 */
export class ConfigSession {
  private readonly listeners: ListenerSet<SessionSnapshot> = new ListenerSet();
  private readonly fileChangeListeners: ListenerSet<readonly string[]> = new ListenerSet();
  private snapshot: SessionSnapshot;
  private nextRequestId: number = 1;
  private awaitedComposeId: number | undefined;
  private awaitedApplyId: number | undefined;
  private isOpened: boolean = false;
  private readonly fileRequests: Map<number, PendingFileRequest> = new Map();
  /** Edits whose caller stopped waiting, by request id, with their file; a late answer still counts as a change. */
  private readonly abandonedEdits: Map<number, string> = new Map();

  /**
   * @param transport - Channel to the server; the session opens and closes it.
   * @param options - Initial apply mode.
   */
  constructor(
    private readonly transport: ConfigTransport,
    options: ConfigSessionOptions = {},
  ) {
    this.snapshot = {
      connection: { kind: "connecting" },
      applied: undefined,
      draft: undefined,
      selection: EMPTY_SELECTION,
      composition: IDLE_REQUEST,
      application: IDLE_REQUEST,
      isLiveApply: options.isLiveApply ?? false,
      hasPendingChanges: false,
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
    this.awaitedApplyId = undefined;
    this.awaitedComposeId = undefined;
    this.update({ composition: IDLE_REQUEST, application: IDLE_REQUEST });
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
   * @param value - New value.
   */
  setValue(path: string, value: JsonValue): void {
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

  /** Drop the edits not yet applied. */
  discardChanges(): void {
    const applied: ConfigDocument | undefined = this.snapshot.applied;
    if (applied === undefined) {
      return;
    }
    this.awaitedComposeId = undefined;
    this.update({ selection: applied.selection, draft: applied, composition: IDLE_REQUEST });
  }

  /** Ask the server to apply the current selection. */
  apply(): void {
    const requestId: number = this.nextRequestId++;
    this.awaitedApplyId = requestId;
    const isSent: boolean = this.transport.send({ type: "apply", requestId, selection: this.snapshot.selection });
    if (!isSent) {
      this.awaitedApplyId = undefined;
    }
    this.update({ application: isSent ? { kind: "pending" } : { kind: "failed", message: "Not connected to the config server" } });
  }

  /**
   * Switch between applying each edit at once and applying on request; switching on applies pending edits.
   *
   * @param isLiveApply - Whether to apply each edit at once.
   */
  setLiveApply(isLiveApply: boolean): void {
    this.update({ isLiveApply });
    if (isLiveApply && this.snapshot.hasPendingChanges) {
      this.apply();
    }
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
   * Edit a YAML file of the config directory and save it, then compose the selection again with the saved file, or
   * apply it in live mode.
   *
   * @param path - Path relative to the config directory, as the document's files list it.
   * @param revision - Revision of the content the edits were made on.
   * @param edits - Edits to save, in order; a draft's edits.
   * @param signal - Stops waiting for the answer when aborted. The server may still save the edits; if it does,
   *   {@link ConfigSession.subscribeFileChanges} listeners hear of the file.
   * @returns The file as saved.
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
        this.abandonedEdits.set(requestId, path);
        pending.reject("Saving was cancelled");
      }
    };
    signal?.addEventListener("abort", abandon, { once: true });
    try {
      const saved: ConfigFileContent = await answer;
      this.afterSave();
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

  private afterSave(): void {
    if (this.snapshot.isLiveApply) {
      this.apply();
    } else {
      this.compose();
    }
  }

  private edit(selection: ConfigSelection): void {
    this.update({ selection });
    if (this.snapshot.isLiveApply) {
      this.apply();
    } else {
      this.compose();
    }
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
        if (message.requestId === this.awaitedComposeId) {
          this.awaitedComposeId = undefined;
          this.update({ draft: message.document, selection: message.document.selection, composition: IDLE_REQUEST });
        }
        return;
      case "applied":
        this.receiveApplied(message.requestId, message.document);
        return;
      case "file": {
        const content: ConfigFileContent = { path: message.path, text: message.text, revision: message.revision, entries: message.entries };
        this.fileRequests.get(message.requestId)?.resolve(content);
        this.fileRequests.delete(message.requestId);
        if (this.abandonedEdits.delete(message.requestId)) {
          this.afterSave();
          this.fileChangeListeners.notify([message.path]);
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

  private receiveApplied(requestId: number | null, document: ConfigDocument): void {
    if (requestId !== null && requestId === this.awaitedApplyId) {
      this.awaitedApplyId = undefined;
      const isSuperseded: boolean = this.awaitedComposeId !== undefined;
      this.update({
        applied: document,
        application: IDLE_REQUEST,
        ...(isSuperseded ? {} : { draft: document, selection: document.selection, composition: IDLE_REQUEST }),
      });
      return;
    }
    const previous: ConfigDocument | undefined = this.snapshot.applied;
    const isEditing: boolean = previous !== undefined && !selectionEquals(this.snapshot.selection, previous.selection);
    if (!isEditing) {
      this.update({ applied: document, draft: document, selection: document.selection, composition: IDLE_REQUEST });
      return;
    }
    this.update({ applied: document });
    if (requestId === null) {
      // The server is back with edits made while it was away.
      if (this.snapshot.isLiveApply) {
        this.apply();
      } else {
        this.compose();
      }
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
    } else if (requestId === this.awaitedApplyId) {
      this.awaitedApplyId = undefined;
      this.update({ application: { kind: "failed", message } });
    } else if (requestId === this.awaitedComposeId) {
      this.awaitedComposeId = undefined;
      this.update({ composition: { kind: "failed", message } });
    }
  }

  private changeConnection(connection: ConnectionState): void {
    if (connection.kind === "closed") {
      this.rejectFileRequests("The connection was lost before the server answered");
    }
    if (connection.kind !== "closed" || this.awaitedApplyId === undefined) {
      this.update({ connection });
      return;
    }
    this.awaitedApplyId = undefined;
    this.update({ connection, application: { kind: "failed", message: "The connection was lost before the server answered" } });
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
    const next: SessionSnapshot = { ...this.snapshot, ...changes };
    const hasPendingChanges: boolean =
      next.applied !== undefined &&
      (!selectionEquals(next.selection, next.applied.selection) || (next.draft !== undefined && !composesAlike(next.draft, next.applied)));
    this.snapshot = { ...next, hasPendingChanges };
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

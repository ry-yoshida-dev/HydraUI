import type { ConfigFileContent } from "../content/ConfigFileContent.js";
import type { FileEdit } from "../drafts/FileEdit.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";
import { ListenerSet } from "../event/ListenerSet.js";
import type { Unsubscribe } from "../event/Unsubscribe.js";
import type { ClientMessage } from "../protocol/ClientMessage.js";
import type { ProtocolError } from "../protocol/ProtocolError.js";
import type { ServerMessage } from "../protocol/ServerMessage.js";
import type { ConfigTransport } from "../transport/ConfigTransport.js";
import type { TransportState } from "../transport/TransportState.js";
import { FileEditError } from "./FileEditError.js";
import { FileReadError, type FileReadFailure } from "./FileReadError.js";
import { IDLE_REQUEST } from "./RequestState.js";
import type { SessionSnapshot } from "./SessionSnapshot.js";

/**
 * Session with one config server: the config it composes, and reading and editing the YAML files of its config
 * directory. Saving a file, or hearing that one changed, composes the config again, so the document shows what the
 * files now hold; only the answer to the latest compose request is taken.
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
  // Edits leave a file's explanation as it was, so answers to them carry none and the one last read is kept.
  private readonly docs: Map<string, string | null> = new Map();

  /**
   * @param transport - Channel to the server; the session opens and closes it.
   */
  constructor(private readonly transport: ConfigTransport) {
    this.snapshot = {
      connection: { kind: "disconnected" },
      document: undefined,
      composition: IDLE_REQUEST,
      protocolProblem: undefined,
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
   * Be notified when YAML files are added, removed or changed by another client or another program. The config is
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

  /** Connect to the server; calls while open do nothing. Until then the connection is `disconnected`. */
  open(): void {
    if (this.isOpened) {
      return;
    }
    this.isOpened = true;
    this.transport.open({
      onMessage: (message: ServerMessage) => this.receive(message),
      onStateChange: (state: TransportState) => this.changeConnection(state),
      onProtocolError: (error: ProtocolError) => this.update({ protocolProblem: { kind: "unreadableMessage", message: error.message } }),
    });
  }

  /**
   * Disconnect; {@link ConfigSession.open} connects again. Requests still awaiting an answer are
   * dropped, file reads and edits in flight fail, and the connection becomes `disconnected`.
   */
  close(): void {
    if (!this.isOpened) {
      return;
    }
    this.isOpened = false;
    this.transport.close();
    this.rejectFileRequests("The session was closed before the server answered");
    this.awaitedComposeId = undefined;
    this.update({ connection: { kind: "disconnected" }, composition: IDLE_REQUEST, protocolProblem: undefined });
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
      return Promise.reject(new FileReadError("A file path is required", "refused"));
    }
    const requestId: number = this.nextRequestId++;
    return this.requestFile(
      { type: "read", requestId, path },
      (message: string, reason: FileReadFailure) => new FileReadError(message, reason),
    );
  }

  /**
   * Edit a YAML file of the config directory and save it, then compose the config again with the saved file.
   *
   * @param path - Path relative to the config directory, as the document's files list it.
   * @param revision - Revision of the content the edits were made on.
   * @param edits - Edits to save, in order; a draft's edits.
   * @param signal - Stops waiting for the answer when aborted. The server may still save the edits; if it does,
   *   {@link ConfigSession.subscribeFileSaves} listeners hear of the file as saved.
   * @returns The file as saved, also passed to {@link ConfigSession.subscribeFileSaves} listeners.
   * @throws {@link FileEditError} If the path or revision is empty or no edit is given, not connected, the server refuses the edits or the file changed since it was read,
   *   the connection is lost first, or the signal is aborted first.
   */
  async editFile(path: string, revision: string, edits: readonly FileEdit[], signal?: AbortSignal): Promise<ConfigFileContent> {
    if (path === "" || revision === "" || edits.length === 0) {
      throw new FileEditError("A file path, a revision and at least one edit are required");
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
        pending.reject("Saving was cancelled", "lost");
      }
    };
    signal?.addEventListener("abort", abandon, { once: true });
    try {
      const saved: ConfigFileContent = await answer;
      this.announceSave(saved);
      return saved;
    } finally {
      signal?.removeEventListener("abort", abandon);
    }
  }

  private requestFile(message: ClientMessage, failure: (message: string, reason: FileReadFailure) => Error): Promise<ConfigFileContent> {
    if (!this.transport.send(message)) {
      return Promise.reject(failure("Not connected to the config server", "lost"));
    }
    return new Promise<ConfigFileContent>((resolve: (content: ConfigFileContent) => void, reject: (error: Error) => void) => {
      this.fileRequests.set(message.requestId, {
        resolve,
        reject: (text: string, reason: FileReadFailure) => reject(failure(text, reason)),
      });
    });
  }

  private compose(): void {
    const requestId: number = this.nextRequestId++;
    // Not connected, nothing is asked: the next connection greets with the config as composed then.
    if (this.transport.send({ type: "compose", requestId })) {
      this.awaitedComposeId = requestId;
      this.update({ composition: { kind: "pending" } });
    }
  }

  private receive(message: ServerMessage): void {
    switch (message.type) {
      case "composed":
        this.receiveComposed(message.requestId, message.document);
        return;
      case "file":
        this.receiveFile(message);
        return;
      case "changed":
        this.compose();
        this.fileChangeListeners.notify(message.paths);
        return;
      case "failed":
        this.receiveFailure(message.requestId, message.message);
        return;
      case "composeFailed":
        // The greeting of a connection whose files do not compose; an answer still awaited would be newer.
        if (this.awaitedComposeId === undefined) {
          this.update({ composition: { kind: "failed", message: message.message } });
        }
        return;
      default: {
        const unreachable: never = message;
        throw new TypeError(`Unknown message: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  private receiveFile(message: FileMessage): void {
    const content: ConfigFileContent = this.contentOf(message);
    this.fileRequests.get(message.requestId)?.resolve(content);
    this.fileRequests.delete(message.requestId);
    if (this.abandonedEdits.delete(message.requestId)) {
      this.announceSave(content);
    }
  }

  /** The file a message carries, with the explanation last read for it where the message leaves it out. */
  private contentOf(message: FileMessage): ConfigFileContent {
    if (message.doc !== undefined) {
      this.docs.set(message.path, message.doc);
    }
    return {
      path: message.path,
      text: message.text,
      revision: message.revision,
      entries: message.entries,
      editScope: message.editScope,
      doc: this.docs.get(message.path) ?? null,
    };
  }

  /** Compose the config again with a saved file, and tell the listeners of saves. */
  private announceSave(content: ConfigFileContent): void {
    this.compose();
    this.fileSaveListeners.notify(content);
  }

  private receiveComposed(requestId: number | null, document: ConfigDocument): void {
    if (requestId !== null) {
      if (requestId === this.awaitedComposeId) {
        this.awaitedComposeId = undefined;
        this.update({ document, composition: IDLE_REQUEST });
      }
      return;
    }
    // The config a client is greeted with on connect; an answer still awaited would be newer.
    if (this.awaitedComposeId === undefined) {
      this.update({ document, composition: IDLE_REQUEST });
    }
  }

  private receiveFailure(requestId: number | null, message: string): void {
    if (requestId === null) {
      this.update({ protocolProblem: { kind: "unreadableRequest", message } });
      return;
    }
    this.abandonedEdits.delete(requestId);
    const fileRequest: PendingFileRequest | undefined = this.fileRequests.get(requestId);
    if (fileRequest !== undefined) {
      this.fileRequests.delete(requestId);
      fileRequest.reject(message, "refused");
      return;
    }
    if (requestId === this.awaitedComposeId) {
      this.awaitedComposeId = undefined;
      this.update({ composition: { kind: "failed", message } });
    }
  }

  private changeConnection(connection: TransportState): void {
    switch (connection.kind) {
      case "closed":
        // Requests sent on the lost connection get no answer; the next one greets with the config as composed.
        this.rejectFileRequests("The connection was lost before the server answered");
        this.awaitedComposeId = undefined;
        this.update({ connection, composition: IDLE_REQUEST });
        return;
      case "open":
        // A problem belongs to the connection it happened on.
        this.update({ connection, protocolProblem: undefined });
        return;
      case "connecting":
        this.update({ connection });
        return;
      default: {
        const unreachable: never = connection;
        throw new TypeError(`Unknown connection state: ${JSON.stringify(unreachable)}`);
      }
    }
  }

  private rejectFileRequests(reason: string): void {
    const pending: PendingFileRequest[] = [...this.fileRequests.values()];
    this.fileRequests.clear();
    this.abandonedEdits.clear();
    for (const fileRequest of pending) {
      fileRequest.reject(reason, "lost");
    }
  }

  private update(changes: Partial<SessionSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    this.listeners.notify(this.snapshot);
  }
}

type FileMessage = Extract<ServerMessage, { readonly type: "file" }>;

interface PendingFileRequest {
  readonly resolve: (content: ConfigFileContent) => void;
  readonly reject: (message: string, reason: FileReadFailure) => void;
}

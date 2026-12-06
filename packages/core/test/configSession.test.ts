import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { ConfigFileContent } from "../src/content/ConfigFileContent.js";
import { ConfigSession } from "../src/session/ConfigSession.js";
import { FileEditError } from "../src/session/FileEditError.js";
import { FileReadError, type FileReadFailure } from "../src/session/FileReadError.js";
import { documentOf } from "./support/documents.js";
import { FakeTransport } from "./support/FakeTransport.js";

const VIT_FILE: ConfigFileContent = {
  path: "model/vit.yaml",
  text: "name: vit\n",
  revision: "r1",
  entries: [{ kind: "value", key: "name", type: "string", value: "vit", comment: null }],
  editScope: "full",
  doc: null,
};

describe("ConfigSession", () => {
  let transport: FakeTransport;
  let session: ConfigSession;

  beforeEach(() => {
    transport = new FakeTransport();
    session = new ConfigSession(transport);
    session.open();
    transport.connect();
    transport.receive({ type: "composed", requestId: null, document: documentOf() });
  });

  it("is disconnected until opened", () => {
    const unopened: ConfigSession = new ConfigSession(new FakeTransport());
    assert.equal(unopened.getSnapshot().connection.kind, "disconnected");
  });

  it("starts from the config the server greets it with", () => {
    const snapshot = session.getSnapshot();
    assert.equal(snapshot.connection.kind, "open");
    assert.deepEqual(snapshot.document, documentOf());
    assert.equal(snapshot.protocolProblem, undefined);
  });

  it("takes only the answer to the latest compose request", () => {
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2 });
    transport.receive({ type: "composed", requestId: 1, document: documentOf(0.01) });
    assert.equal(session.getSnapshot().composition.kind, "pending");
    assert.deepEqual(session.getSnapshot().document, documentOf());
    transport.receive({ type: "composed", requestId: 2, document: documentOf(0.02) });
    assert.equal(session.getSnapshot().composition.kind, "idle");
    assert.deepEqual(session.getSnapshot().document, documentOf(0.02));
  });

  it("reports failures of the latest compose", () => {
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    transport.receive({ type: "failed", requestId: 1, message: "Broken file" });
    assert.deepEqual(session.getSnapshot().composition, { kind: "failed", message: "Broken file" });
  });

  it("takes the greeting of a new connection, dropping the compose it lost", () => {
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    transport.disconnect();
    assert.equal(session.getSnapshot().composition.kind, "idle");
    transport.connect();
    transport.receive({ type: "composed", requestId: null, document: documentOf(0.5) });
    assert.deepEqual(session.getSnapshot().document, documentOf(0.5));
  });

  it("keeps an awaited answer over a greeting", () => {
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    transport.receive({ type: "composed", requestId: null, document: documentOf(0.5) });
    assert.deepEqual(session.getSnapshot().document, documentOf());
  });

  it("tells unreadable messages from unreadable requests, until a connection opens", () => {
    transport.fail("message.type must be a string");
    assert.deepEqual(session.getSnapshot().protocolProblem, { kind: "unreadableMessage", message: "message.type must be a string" });
    transport.receive({ type: "failed", requestId: null, message: "The request is not JSON" });
    assert.deepEqual(session.getSnapshot().protocolProblem, { kind: "unreadableRequest", message: "The request is not JSON" });
    transport.disconnect();
    assert.notEqual(session.getSnapshot().protocolProblem, undefined);
    transport.connect();
    assert.equal(session.getSnapshot().protocolProblem, undefined);
  });

  it("notifies subscribers, closes the transport and shows the session disconnected", () => {
    const connections: string[] = [];
    session.subscribe((snapshot) => connections.push(snapshot.connection.kind));
    transport.fail("unreadable");
    session.close();
    assert.equal(transport.isClosed, true);
    assert.deepEqual(connections, ["open", "disconnected"]);
    assert.equal(session.getSnapshot().protocolProblem, undefined);
  });

  it("composes again and tells listeners when files change elsewhere", () => {
    const heard: (readonly string[])[] = [];
    session.subscribeFileChanges((paths: readonly string[]) => heard.push(paths));
    transport.receive({ type: "changed", requestId: null, paths: ["model/vit.yaml"] });
    assert.deepEqual(heard, [["model/vit.yaml"]]);
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 1 });
  });

  it("settles the requests in flight when closed", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    session.close();
    await assert.rejects(read, FileReadError);
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("reads files", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    assert.deepEqual(transport.lastSent(), { type: "read", requestId: 1, path: "model/vit.yaml" });
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    assert.deepEqual(await read, VIT_FILE);
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("keeps the explanation read before when an edit's answer leaves it out", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE, doc: "# ViT" });
    await read;
    const edits = [{ op: "set", key: ["name"], type: "string", value: "vit2" }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits);
    transport.receive({ type: "file", requestId: 2, ...VIT_FILE, text: "name: vit2\n", revision: "r2", doc: undefined });
    assert.equal((await saved).doc, "# ViT");
  });

  it("saves file edits and composes the config again", async () => {
    const heard: ConfigFileContent[] = [];
    session.subscribeFileSaves((content: ConfigFileContent) => heard.push(content));
    const edits = [{ op: "set", key: ["name"], type: "string", value: "vit2" }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits);
    assert.deepEqual(transport.lastSent(), { type: "edit", requestId: 1, path: "model/vit.yaml", revision: "r1", edits });
    const after: ConfigFileContent = { ...VIT_FILE, text: "name: vit2\n", revision: "r2" };
    transport.receive({ type: "file", requestId: 1, ...after });
    assert.deepEqual(await saved, after);
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2 });
    assert.deepEqual(heard, [after]);
  });

  it("stops waiting for a cancelled save, and reports the file if the server saved it anyway", async () => {
    const heard: ConfigFileContent[] = [];
    const changed: (readonly string[])[] = [];
    session.subscribeFileSaves((content: ConfigFileContent) => heard.push(content));
    session.subscribeFileChanges((paths: readonly string[]) => changed.push(paths));
    const controller: AbortController = new AbortController();
    const edits = [{ op: "remove", key: ["name"] }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits, controller.signal);
    controller.abort();
    await assert.rejects(saved, FileEditError);
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    assert.deepEqual(heard, [VIT_FILE]);
    assert.deepEqual(changed, []);
    assert.equal(transport.lastSent().type, "compose");
    await assert.rejects(session.editFile("model/vit.yaml", "r1", edits, AbortSignal.abort()), FileEditError);
  });

  it("keeps a save whose listener throws, reporting the error on its own", async () => {
    const deferred: (() => void)[] = [];
    const queue: typeof queueMicrotask = globalThis.queueMicrotask;
    globalThis.queueMicrotask = (callback: () => void) => deferred.push(callback);
    try {
      session.subscribeFileSaves(() => {
        throw new Error("listener failed");
      });
      const edits = [{ op: "remove", key: ["name"] }] as const;
      const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits);
      transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
      assert.deepEqual(await saved, VIT_FILE);
    } finally {
      globalThis.queueMicrotask = queue;
    }
    assert.equal(deferred.length, 1);
    assert.throws(() => deferred[0]?.(), /listener failed/);
  });

  it("fails file edits the server refuses, cannot send or loses", async () => {
    const edits = [{ op: "remove", key: ["name"] }] as const;
    const refused: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "stale", edits);
    transport.receive({ type: "failed", requestId: 1, message: "The file changed after it was read" });
    await assert.rejects(refused, FileEditError);
    await assert.rejects(session.editFile("model/vit.yaml", "r1", []), FileEditError);
    await assert.rejects(session.editFile("model/vit.yaml", "", edits), FileEditError);
    transport.disconnect();
    await assert.rejects(session.editFile("model/vit.yaml", "r1", edits), FileEditError);
  });

  it("fails file reads the server refuses, cannot send or loses", async () => {
    const refused: Promise<ConfigFileContent> = session.readFile("../secret.yaml");
    transport.receive({ type: "failed", requestId: 1, message: "No YAML file" });
    await assert.rejects(refused, isReadError("refused"));
    const lost: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    transport.disconnect();
    await assert.rejects(lost, isReadError("lost"));
    await assert.rejects(session.readFile("model/vit.yaml"), isReadError("lost"));
    await assert.rejects(session.readFile(""), FileReadError);
  });

  it("fails file reads in flight as lost when the session closes", async () => {
    const pending: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    session.close();
    await assert.rejects(pending, isReadError("lost"));
  });

  it("reports a greeting of files that do not compose", () => {
    transport.receive({ type: "composeFailed", message: "Broken file" });
    assert.deepEqual(session.getSnapshot().composition, { kind: "failed", message: "Broken file" });
    assert.equal(session.getSnapshot().protocolProblem, undefined);
  });

  it("keeps an awaited answer over a failed greeting", () => {
    transport.receive({ type: "changed", requestId: null, paths: ["a.yaml"] });
    transport.receive({ type: "composeFailed", message: "Broken file" });
    assert.deepEqual(session.getSnapshot().composition, { kind: "pending" });
  });
});

function isReadError(reason: FileReadFailure): (error: unknown) => boolean {
  return (error: unknown): boolean => error instanceof FileReadError && error.reason === reason;
}

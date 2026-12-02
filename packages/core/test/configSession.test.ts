import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { ConfigSelection } from "../src/document/ConfigSelection.js";
import type { ConfigFileContent } from "../src/content/ConfigFileContent.js";
import { withLayouts } from "../src/content/withLayouts.js";
import { ConfigSession } from "../src/session/ConfigSession.js";
import { FileEditError } from "../src/session/FileEditError.js";
import { FileReadError } from "../src/session/FileReadError.js";
import { documentOf } from "./support/documents.js";
import { FakeTransport } from "./support/FakeTransport.js";

const VIT: ConfigSelection = { groups: { model: "vit" }, values: {} };
const VIT_FILE: ConfigFileContent = {
  path: "model/vit.yaml",
  text: "name: vit\n",
  revision: "r1",
  entries: [{ kind: "value", key: "name", type: "string", value: "vit", comment: null }],
  editScope: "full",
  doc: null,
};

/** A file as the session hands it on: its keys with how each is written. */
function laidOut(content: ConfigFileContent): ConfigFileContent {
  return { ...content, entries: content.entries === null ? null : withLayouts(content.entries, content.text) };
}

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

  it("starts from the config the server greets it with", () => {
    const snapshot = session.getSnapshot();
    assert.equal(snapshot.connection.kind, "open");
    assert.deepEqual(snapshot.selection, { groups: {}, values: {} });
    assert.notEqual(snapshot.document, undefined);
  });

  it("composes each edit", () => {
    session.selectGroup("model", "vit");
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 1, selection: VIT });
    assert.equal(session.getSnapshot().composition.kind, "pending");
    transport.receive({ type: "composed", requestId: 1, document: documentOf(VIT) });
    assert.equal(session.getSnapshot().composition.kind, "idle");
    assert.equal(session.getSnapshot().document?.groups[0]?.selected, "vit");
  });

  it("takes only the answer to the latest edit", () => {
    session.setValue("lr", 0.01);
    session.setValue("lr", 0.02);
    transport.receive({ type: "composed", requestId: 1, document: documentOf({ groups: {}, values: { lr: 0.01 } }) });
    assert.deepEqual(session.getSnapshot().selection.values, { lr: 0.02 });
    assert.equal(session.getSnapshot().composition.kind, "pending");
    transport.receive({ type: "composed", requestId: 2, document: documentOf({ groups: {}, values: { lr: 0.02 } }) });
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("adopts the selection the server normalized", () => {
    session.setValue("lr", 0.001);
    transport.receive({ type: "composed", requestId: 1, document: documentOf() });
    assert.deepEqual(session.getSnapshot().selection, { groups: {}, values: {} });
  });

  it("reports failures of the latest compose", () => {
    session.selectGroup("model", "bert");
    transport.receive({ type: "failed", requestId: 1, message: "Unknown option" });
    assert.deepEqual(session.getSnapshot().composition, { kind: "failed", message: "Unknown option" });
  });

  it("resets the values and groups under a section only", () => {
    session.selectGroup("model", "vit");
    session.setValue("model.depth", 4);
    session.setValue("modeling", 1);
    session.setValue("lr", 0.5);
    session.resetSection("model");
    assert.deepEqual(session.getSnapshot().selection, { groups: {}, values: { modeling: 1, lr: 0.5 } });
  });

  it("resets values and groups to their defaults", () => {
    session.setValue("lr", 0.5);
    session.selectGroup("model", "vit");
    session.resetValue("lr");
    session.resetGroup("model");
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 4, selection: { groups: {}, values: {} } });
    session.setValue("lr", 0.5);
    session.resetAll();
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 6, selection: { groups: {}, values: {} } });
  });

  it("recomposes edits made while disconnected once the server is back", () => {
    transport.disconnect();
    session.setValue("lr", 0.5);
    assert.equal(transport.sent.length, 0);
    assert.equal(session.getSnapshot().composition.kind, "pending");
    transport.connect();
    transport.receive({ type: "composed", requestId: null, document: documentOf() });
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2, selection: { groups: {}, values: { lr: 0.5 } } });
  });

  it("composes its own selection again when greeted after reconnecting", () => {
    transport.receive({ type: "composed", requestId: null, document: documentOf(VIT) });
    assert.deepEqual(session.getSnapshot().selection, { groups: {}, values: {} });
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 1, selection: { groups: {}, values: {} } });
  });

  it("notifies subscribers and closes the transport", () => {
    let notifications: number = 0;
    session.subscribe(() => {
      notifications += 1;
    });
    session.setValue("lr", 0.5);
    assert.ok(notifications > 0);
    session.close();
    assert.equal(transport.isClosed, true);
  });

  it("composes again and tells listeners when files change elsewhere", () => {
    const heard: (readonly string[])[] = [];
    session.subscribeFileChanges((paths: readonly string[]) => heard.push(paths));
    transport.receive({ type: "changed", requestId: null, paths: ["model/vit.yaml"] });
    assert.deepEqual(heard, [["model/vit.yaml"]]);
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 1, selection: { groups: {}, values: {} } });
  });

  it("settles the requests in flight when closed", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    session.setValue("lr", 0.5);
    session.close();
    await assert.rejects(read, FileReadError);
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("reads files apart from the edits", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    assert.deepEqual(transport.lastSent(), { type: "read", requestId: 1, path: "model/vit.yaml" });
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    assert.deepEqual(await read, laidOut(VIT_FILE));
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("saves file edits and composes the selection again", async () => {
    const heard: ConfigFileContent[] = [];
    session.subscribeFileSaves((content: ConfigFileContent) => heard.push(content));
    const edits = [{ op: "set", key: ["name"], type: "string", value: "vit2" }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits);
    assert.deepEqual(transport.lastSent(), { type: "edit", requestId: 1, path: "model/vit.yaml", revision: "r1", edits });
    const after: ConfigFileContent = { ...VIT_FILE, text: "name: vit2\n", revision: "r2" };
    transport.receive({ type: "file", requestId: 1, ...after });
    assert.deepEqual(await saved, laidOut(after));
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2, selection: { groups: {}, values: {} } });
    assert.deepEqual(heard, [laidOut(after)]);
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
    assert.deepEqual(heard, [laidOut(VIT_FILE)]);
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
      assert.deepEqual(await saved, laidOut(VIT_FILE));
    } finally {
      globalThis.queueMicrotask = queue;
    }
    assert.equal(deferred.length, 1);
    assert.throws(() => deferred[0]?.(), /listener failed/);
  });

  it("refuses values JSON cannot send", () => {
    assert.throws(() => session.setValue("lr", Number.NaN), RangeError);
    assert.throws(() => session.setValue("sizes", [1, Number.POSITIVE_INFINITY]), RangeError);
    assert.throws(() => session.setValue("", 1), RangeError);
  });

  it("fails file edits the server refuses, cannot send or loses", async () => {
    const edits = [{ op: "remove", key: ["name"] }] as const;
    const refused: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "stale", edits);
    transport.receive({ type: "failed", requestId: 1, message: "The file changed after it was read" });
    await assert.rejects(refused, FileEditError);
    await assert.rejects(session.editFile("model/vit.yaml", "r1", []), FileEditError);
    transport.disconnect();
    await assert.rejects(session.editFile("model/vit.yaml", "r1", edits), FileEditError);
  });

  it("fails file reads the server refuses, cannot send or loses", async () => {
    const refused: Promise<ConfigFileContent> = session.readFile("../secret.yaml");
    transport.receive({ type: "failed", requestId: 1, message: "No YAML file" });
    await assert.rejects(refused, FileReadError);
    const lost: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    transport.disconnect();
    await assert.rejects(lost, FileReadError);
    await assert.rejects(session.readFile("model/vit.yaml"), FileReadError);
    await assert.rejects(session.readFile(""), FileReadError);
  });
});

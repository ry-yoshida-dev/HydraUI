import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { ConfigSelection } from "../src/document/ConfigSelection.js";
import type { ConfigFileContent } from "../src/content/ConfigFileContent.js";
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
};

describe("ConfigSession", () => {
  let transport: FakeTransport;
  let session: ConfigSession;

  beforeEach(() => {
    transport = new FakeTransport();
    session = new ConfigSession(transport);
    session.open();
    transport.connect();
    transport.receive({ type: "applied", requestId: null, document: documentOf() });
  });

  it("starts from the config the server applies", () => {
    const snapshot = session.getSnapshot();
    assert.equal(snapshot.connection.kind, "open");
    assert.deepEqual(snapshot.selection, { groups: {}, values: {} });
    assert.equal(snapshot.hasPendingChanges, false);
  });

  it("composes each edit and keeps it pending until applied", () => {
    session.selectGroup("model", "vit");
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 1, selection: VIT });
    assert.equal(session.getSnapshot().composition.kind, "pending");
    transport.receive({ type: "composed", requestId: 1, document: documentOf(VIT) });
    assert.equal(session.getSnapshot().composition.kind, "idle");
    assert.equal(session.getSnapshot().draft?.groups[0]?.selected, "vit");
    assert.equal(session.getSnapshot().hasPendingChanges, true);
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
    assert.equal(session.getSnapshot().hasPendingChanges, false);
  });

  it("applies the selection and clears the pending changes", () => {
    session.selectGroup("model", "vit");
    transport.receive({ type: "composed", requestId: 1, document: documentOf(VIT) });
    session.apply();
    assert.deepEqual(transport.lastSent(), { type: "apply", requestId: 2, selection: VIT });
    assert.equal(session.getSnapshot().application.kind, "pending");
    transport.receive({ type: "applied", requestId: 2, document: documentOf(VIT) });
    assert.equal(session.getSnapshot().application.kind, "idle");
    assert.equal(session.getSnapshot().hasPendingChanges, false);
  });

  it("reports failures of the latest compose and apply", () => {
    session.selectGroup("model", "bert");
    transport.receive({ type: "failed", requestId: 1, message: "Unknown option" });
    assert.deepEqual(session.getSnapshot().composition, { kind: "failed", message: "Unknown option" });
    session.apply();
    transport.receive({ type: "failed", requestId: 2, message: "rejected" });
    assert.deepEqual(session.getSnapshot().application, { kind: "failed", message: "rejected" });
  });

  it("resets the values and groups under a section only", () => {
    session.selectGroup("model", "vit");
    session.setValue("model.depth", 4);
    session.setValue("modeling", 1);
    session.setValue("lr", 0.5);
    session.resetSection("model");
    assert.deepEqual(session.getSnapshot().selection, { groups: {}, values: { modeling: 1, lr: 0.5 } });
  });

  it("follows configs applied elsewhere unless editing", () => {
    transport.receive({ type: "applied", requestId: 50, document: documentOf(VIT) });
    assert.deepEqual(session.getSnapshot().selection, VIT);
    session.setValue("lr", 0.5);
    transport.receive({ type: "applied", requestId: 51, document: documentOf() });
    assert.deepEqual(session.getSnapshot().selection.values, { lr: 0.5 });
    assert.deepEqual(session.getSnapshot().applied?.selection, { groups: {}, values: {} });
  });

  it("discards edits back to the applied config", () => {
    session.setValue("lr", 0.5);
    session.discardChanges();
    assert.deepEqual(session.getSnapshot().selection, { groups: {}, values: {} });
    assert.equal(session.getSnapshot().composition.kind, "idle");
    transport.receive({ type: "composed", requestId: 1, document: documentOf({ groups: {}, values: { lr: 0.5 } }) });
    assert.deepEqual(session.getSnapshot().selection.values, {});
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

  it("applies every edit in live mode", () => {
    session.setLiveApply(true);
    session.setValue("lr", 0.5);
    assert.equal(transport.lastSent().type, "apply");
    transport.receive({ type: "applied", requestId: 1, document: documentOf({ groups: {}, values: { lr: 0.5 } }) });
    assert.equal(session.getSnapshot().hasPendingChanges, false);
  });

  it("applies pending edits when switching to live mode", () => {
    session.setValue("lr", 0.5);
    transport.receive({ type: "composed", requestId: 1, document: documentOf({ groups: {}, values: { lr: 0.5 } }) });
    session.setLiveApply(true);
    assert.equal(transport.lastSent().type, "apply");
  });

  it("recomposes edits made while disconnected once the server is back", () => {
    transport.disconnect();
    session.setValue("lr", 0.5);
    assert.equal(transport.sent.length, 0);
    assert.equal(session.getSnapshot().composition.kind, "pending");
    transport.connect();
    transport.receive({ type: "applied", requestId: null, document: documentOf() });
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2, selection: { groups: {}, values: { lr: 0.5 } } });
  });

  it("fails an apply that cannot be sent or loses its connection", () => {
    transport.disconnect();
    session.apply();
    assert.equal(session.getSnapshot().application.kind, "failed");
    transport.connect();
    session.apply();
    transport.disconnect();
    assert.equal(session.getSnapshot().application.kind, "failed");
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
    session.apply();
    session.close();
    await assert.rejects(read, FileReadError);
    assert.equal(session.getSnapshot().composition.kind, "idle");
    assert.equal(session.getSnapshot().application.kind, "idle");
  });

  it("reads files apart from the edits", async () => {
    const read: Promise<ConfigFileContent> = session.readFile("model/vit.yaml");
    assert.deepEqual(transport.lastSent(), { type: "read", requestId: 1, path: "model/vit.yaml" });
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    assert.deepEqual(await read, VIT_FILE);
    assert.equal(session.getSnapshot().composition.kind, "idle");
  });

  it("saves file edits and composes the selection again", async () => {
    const edits = [{ op: "set", key: ["name"], type: "string", value: "vit2" }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits);
    assert.deepEqual(transport.lastSent(), { type: "edit", requestId: 1, path: "model/vit.yaml", revision: "r1", edits });
    const after: ConfigFileContent = { ...VIT_FILE, text: "name: vit2\n", revision: "r2" };
    transport.receive({ type: "file", requestId: 1, ...after });
    assert.deepEqual(await saved, after);
    assert.deepEqual(transport.lastSent(), { type: "compose", requestId: 2, selection: { groups: {}, values: {} } });
  });

  it("counts a saved file the application has not been given as pending, and applies saves in live mode", async () => {
    const edits = [{ op: "set", key: ["lr"], type: "float", value: 0.5 }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("config.yaml", "r1", edits);
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    await saved;
    const composed = documentOf();
    transport.receive({ type: "composed", requestId: 2, document: { ...composed, root: { ...composed.root, children: [] } } });
    assert.equal(session.getSnapshot().hasPendingChanges, true);
    session.setLiveApply(true);
    assert.deepEqual(transport.lastSent(), { type: "apply", requestId: 3, selection: { groups: {}, values: {} } });
    const live: Promise<ConfigFileContent> = session.editFile("config.yaml", "r2", edits);
    transport.receive({ type: "file", requestId: 4, ...VIT_FILE });
    await live;
    assert.deepEqual(transport.lastSent(), { type: "apply", requestId: 5, selection: { groups: {}, values: {} } });
  });

  it("stops waiting for a cancelled save, and reports the file if the server saved it anyway", async () => {
    const heard: (readonly string[])[] = [];
    session.subscribeFileChanges((paths: readonly string[]) => heard.push(paths));
    const controller: AbortController = new AbortController();
    const edits = [{ op: "remove", key: ["name"] }] as const;
    const saved: Promise<ConfigFileContent> = session.editFile("model/vit.yaml", "r1", edits, controller.signal);
    controller.abort();
    await assert.rejects(saved, FileEditError);
    transport.receive({ type: "file", requestId: 1, ...VIT_FILE });
    assert.deepEqual(heard, [["model/vit.yaml"]]);
    assert.equal(transport.lastSent().type, "compose");
    await assert.rejects(session.editFile("model/vit.yaml", "r1", edits, AbortSignal.abort()), FileEditError);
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

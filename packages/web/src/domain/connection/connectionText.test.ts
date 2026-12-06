import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { connectionTextOf } from "./connectionTextOf.js";
import { waitingTextOf } from "./waitingTextOf.js";

const labels = englishExplorerLabels;

describe("connectionTextOf", () => {
  it("names each state of the connection", () => {
    assert.equal(connectionTextOf({ kind: "open" }, labels), labels.connected);
    assert.equal(connectionTextOf({ kind: "connecting" }, labels), labels.connecting);
    assert.equal(connectionTextOf({ kind: "disconnected" }, labels), labels.connectionClosed);
  });
});

describe("waitingTextOf", () => {
  it("says the config is on its way once connected", () => {
    assert.equal(waitingTextOf({ kind: "open" }, labels), labels.waitingForServer);
  });

  it("otherwise tells what the connection is doing", () => {
    assert.equal(waitingTextOf({ kind: "connecting" }, labels), labels.connecting);
    assert.equal(waitingTextOf({ kind: "disconnected" }, labels), labels.connectionClosed);
  });
});

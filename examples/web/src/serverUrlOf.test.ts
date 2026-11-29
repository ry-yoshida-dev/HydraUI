import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_SERVER_URL, serverUrlOf } from "./serverUrlOf.js";

describe("serverUrlOf", () => {
  it("falls back to the local server when none is configured", () => {
    assert.equal(serverUrlOf(undefined), `${DEFAULT_SERVER_URL}/`);
    assert.equal(serverUrlOf(""), `${DEFAULT_SERVER_URL}/`);
  });

  it("takes WebSocket URLs", () => {
    assert.equal(serverUrlOf("wss://example.com/config"), "wss://example.com/config");
  });

  it("adds the access token", () => {
    assert.equal(serverUrlOf(undefined, "s3cret"), `${DEFAULT_SERVER_URL}/?token=s3cret`);
    assert.equal(serverUrlOf("ws://localhost:9000/?token=old", "new"), "ws://localhost:9000/?token=new");
    assert.equal(serverUrlOf("ws://localhost:9000/?token=kept", ""), "ws://localhost:9000/?token=kept");
    assert.throws(() => serverUrlOf(undefined, 1), TypeError);
  });

  it("rejects values that are not WebSocket URLs", () => {
    assert.throws(() => serverUrlOf("http://localhost:8766"), TypeError);
    assert.throws(() => serverUrlOf("localhost:8766"), TypeError);
    assert.throws(() => serverUrlOf(8766), TypeError);
  });
});

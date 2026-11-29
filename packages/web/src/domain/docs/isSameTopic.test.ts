import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FILE_TOPIC } from "./DocTopic.js";
import { isSameTopic } from "./isSameTopic.js";

describe("isSameTopic", () => {
  it("tells the file and each key apart", () => {
    assert.equal(isSameTopic(FILE_TOPIC, { kind: "file" }), true);
    assert.equal(isSameTopic({ kind: "key", key: "a.b" }, { kind: "key", key: "a.b" }), true);
    assert.equal(isSameTopic({ kind: "key", key: "a" }, { kind: "key", key: "a.b" }), false);
    assert.equal(isSameTopic(FILE_TOPIC, { kind: "key", key: "a" }), false);
    assert.equal(isSameTopic(undefined, FILE_TOPIC), false);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FILE_TOPIC } from "./DocTopic.js";
import { topicIdOf } from "./topicIdOf.js";

describe("topicIdOf", () => {
  it("names the file apart from a key called file", () => {
    assert.equal(topicIdOf(FILE_TOPIC), "file");
    assert.equal(topicIdOf({ kind: "key", key: "file" }), "key:file");
  });
});

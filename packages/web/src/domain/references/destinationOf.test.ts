import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { destinationOf } from "./destinationOf.js";

describe("destinationOf", () => {
  it("takes the key typed only under a key", () => {
    assert.deepEqual(destinationOf("key", "sink"), { kind: "key", key: "sink" });
    assert.deepEqual(destinationOf("here", "sink"), { kind: "here" });
    assert.deepEqual(destinationOf("global", "sink"), { kind: "global" });
  });
});

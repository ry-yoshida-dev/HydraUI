import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSameLevel } from "./isSameLevel.js";

describe("isSameLevel", () => {
  it("compares the file and every key leading to the level", () => {
    assert.equal(isSameLevel({ filePath: "a.yaml", level: ["model"] }, { filePath: "a.yaml", level: ["model"] }), true);
    assert.equal(isSameLevel({ filePath: "a.yaml", level: ["model"] }, { filePath: "b.yaml", level: ["model"] }), false);
    assert.equal(isSameLevel({ filePath: "a.yaml", level: ["model"] }, { filePath: "a.yaml", level: [] }), false);
    assert.equal(isSameLevel({ filePath: "a.yaml", level: ["a", "b"] }, { filePath: "a.yaml", level: ["a", "c"] }), false);
  });

  it("tells a key holding a newline from two keys", () => {
    assert.equal(isSameLevel({ filePath: "a.yaml", level: ["a\nb"] }, { filePath: "a.yaml", level: ["a", "b"] }), false);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { diffLines } from "./diffLines.js";

describe("diffLines", () => {
  it("lists only the lines removed and added, in file order", () => {
    assert.deepEqual(diffLines("a: 1\nb: 2\nc: 3\n", "a: 1\nb: 5\nc: 3\nd: 4\n"), [
      { kind: "removed", line: 2, text: "b: 2" },
      { kind: "added", line: 2, text: "b: 5" },
      { kind: "added", line: 4, text: "d: 4" },
    ]);
  });

  it("finds nothing between equal texts, and everything against an empty one", () => {
    assert.deepEqual(diffLines("a: 1\n", "a: 1"), []);
    assert.deepEqual(diffLines("", "a: 1\n"), [{ kind: "added", line: 1, text: "a: 1" }]);
    assert.deepEqual(diffLines("a: 1\n", ""), [{ kind: "removed", line: 1, text: "a: 1" }]);
  });
});

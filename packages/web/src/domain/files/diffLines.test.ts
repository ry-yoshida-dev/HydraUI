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

  it("numbers lines after a common start by their place in each text", () => {
    assert.deepEqual(diffLines("a\nb\nc\nd\n", "a\nb\nx\nd\n"), [
      { kind: "removed", line: 3, text: "c" },
      { kind: "added", line: 3, text: "x" },
    ]);
  });

  it("reports every line of a part too long to compare, without comparing it", () => {
    const before: string = Array.from({ length: 2000 }, (_: unknown, index: number) => `a${index}`).join("\n");
    const after: string = Array.from({ length: 2000 }, (_: unknown, index: number) => `b${index}`).join("\n");
    const changes = diffLines(`top\n${before}\nend`, `top\n${after}\nend`);
    assert.equal(changes.length, 4000);
    assert.deepEqual(changes[0], { kind: "removed", line: 2, text: "a0" });
    assert.deepEqual(changes[2000], { kind: "added", line: 2, text: "b0" });
  });
});

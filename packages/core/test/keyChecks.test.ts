import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkKey } from "../src/content/checkKey.js";
import { checkNewKey } from "../src/content/checkNewKey.js";
import type { FileEntry } from "../src/content/FileEntry.js";

const SIBLINGS: readonly FileEntry[] = [
  { kind: "value", key: "name", type: "string", value: "yolo", comment: null },
  { kind: "mapping", key: "thresholds", comment: null, entries: [] },
];

describe("checkNewKey", () => {
  it("tells what keeps a key from being added", () => {
    assert.equal(checkNewKey("iou", SIBLINGS), undefined);
    assert.equal(checkNewKey("  ", SIBLINGS), "empty");
    assert.equal(checkNewKey("a.b", SIBLINGS), "invalid");
    assert.equal(checkNewKey(" a", SIBLINGS), "invalid");
    assert.equal(checkNewKey("name", SIBLINGS), "duplicate");
  });
});

describe("checkKey", () => {
  it("makes the shared checks first, then the further ones in order", () => {
    const calls: string[] = [];
    const record =
      (problem: string | undefined): ((key: string) => string | undefined) =>
      (key: string) => {
        calls.push(`${key}:${String(problem)}`);
        return problem;
      };
    assert.equal(checkKey("a[0]", [record("late")]), "invalid");
    assert.equal(checkKey("", [record("late")]), "empty");
    assert.deepEqual(calls, []);
    assert.equal(checkKey("seed", [record(undefined), record("first"), record("second")]), "first");
    assert.deepEqual(calls, ["seed:undefined", "seed:first"]);
    assert.equal(checkKey("seed", []), undefined);
  });
});

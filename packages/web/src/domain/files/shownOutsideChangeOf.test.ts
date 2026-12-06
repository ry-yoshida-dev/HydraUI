import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FoundOutsideChange } from "./FoundOutsideChange.js";
import { shownOutsideChangeOf } from "./shownOutsideChangeOf.js";

const FOUND: FoundOutsideChange = { path: "a.yaml", revision: "r1", change: { kind: "removed" } };

describe("shownOutsideChangeOf", () => {
  it("tells the change found of the revision shown", () => {
    assert.deepEqual(shownOutsideChangeOf(FOUND, { path: "a.yaml", revision: "r1" }), { kind: "removed" });
  });

  it("tells nothing of another revision or file, or with nothing found or shown", () => {
    assert.equal(shownOutsideChangeOf(FOUND, { path: "a.yaml", revision: "r2" }), undefined);
    assert.equal(shownOutsideChangeOf(FOUND, { path: "b.yaml", revision: "r1" }), undefined);
    assert.equal(shownOutsideChangeOf(undefined, { path: "a.yaml", revision: "r1" }), undefined);
    assert.equal(shownOutsideChangeOf(FOUND, undefined), undefined);
  });
});

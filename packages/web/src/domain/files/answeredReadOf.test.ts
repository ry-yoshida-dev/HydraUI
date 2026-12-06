import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigFileContent } from "@hydra-ui/core";

import { answeredReadOf } from "./answeredReadOf.js";
import type { FileRead } from "./FileRead.js";

function loaded(path: string, revision: string): FileRead {
  const value: ConfigFileContent = { path, text: "", revision, entries: [], editScope: "full", doc: null };
  return { path, state: { kind: "loaded", value } };
}

describe("answeredReadOf", () => {
  it("shows the answer of the current read", () => {
    const answer: FileRead = loaded("b.yaml", "r1");
    assert.deepEqual(answeredReadOf(loaded("a.yaml", "r1"), { ...answer, isCurrent: true, shouldKeepShown: false }), answer);
    assert.deepEqual(answeredReadOf(undefined, { ...answer, isCurrent: true, shouldKeepShown: true }), answer);
  });

  it("drops the answer of a read no longer current", () => {
    const previous: FileRead = loaded("b.yaml", "r1");
    assert.equal(answeredReadOf(previous, { ...loaded("a.yaml", "r1"), isCurrent: false, shouldKeepShown: false }), previous);
  });

  it("keeps content shown of the same file when asked, and replaces it otherwise", () => {
    const previous: FileRead = loaded("a.yaml", "r1");
    const newer: FileRead = loaded("a.yaml", "r2");
    assert.equal(answeredReadOf(previous, { ...newer, isCurrent: true, shouldKeepShown: true }), previous);
    assert.deepEqual(answeredReadOf(previous, { ...newer, isCurrent: true, shouldKeepShown: false }), newer);
    const failed: FileRead = { path: "a.yaml", state: { kind: "failed", message: "lost" } };
    assert.equal(answeredReadOf(previous, { ...failed, isCurrent: true, shouldKeepShown: true }), previous);
  });

  it("replaces a failed read of the same file even when keeping content shown", () => {
    const previous: FileRead = { path: "a.yaml", state: { kind: "failed", message: "lost" } };
    const answer: FileRead = loaded("a.yaml", "r1");
    assert.deepEqual(answeredReadOf(previous, { ...answer, isCurrent: true, shouldKeepShown: true }), answer);
  });
});

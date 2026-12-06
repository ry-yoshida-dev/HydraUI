import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileEditError, FileReadError, type ConfigFileContent } from "@hydra-ui/core";

import { outsideChangeOf } from "./outsideChangeOf.js";

const LATEST: ConfigFileContent = { path: "a.yaml", text: "x: 2\n", revision: "r2", entries: [], editScope: "full", doc: null };

describe("outsideChangeOf", () => {
  it("tells newer content, and nothing for the revision shown", () => {
    assert.deepEqual(outsideChangeOf("r1", { kind: "read", content: LATEST }), { kind: "changed", content: LATEST });
    assert.equal(outsideChangeOf("r2", { kind: "read", content: LATEST }), undefined);
  });

  it("tells the file is gone only when the server refused the read", () => {
    assert.deepEqual(outsideChangeOf("r1", { kind: "failed", error: new FileReadError("not found", "refused") }), { kind: "removed" });
    assert.equal(outsideChangeOf("r1", { kind: "failed", error: new FileReadError("connection lost", "lost") }), undefined);
    assert.equal(outsideChangeOf("r1", { kind: "failed", error: new FileEditError("other") }), undefined);
  });
});

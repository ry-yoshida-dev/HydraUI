import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigFileContent } from "@hydra-ui/core";

import type { FileRead } from "./FileRead.js";
import { replacedReadOf } from "./replacedReadOf.js";

const SAVED: ConfigFileContent = { path: "a.yaml", text: "", revision: "r2", entries: [], editScope: "full", doc: null };

describe("replacedReadOf", () => {
  it("shows content of the file shown", () => {
    const previous: FileRead = { path: "a.yaml", state: { kind: "loading" } };
    assert.deepEqual(replacedReadOf(previous, SAVED), { path: "a.yaml", state: { kind: "loaded", value: SAVED } });
  });

  it("leaves the read of another file, or no read, as it is", () => {
    const previous: FileRead = { path: "b.yaml", state: { kind: "loading" } };
    assert.equal(replacedReadOf(previous, SAVED), previous);
    assert.equal(replacedReadOf(undefined, SAVED), undefined);
  });
});

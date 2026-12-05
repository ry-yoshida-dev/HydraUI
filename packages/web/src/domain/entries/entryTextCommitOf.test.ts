import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { entryTextCommitOf } from "./entryTextCommitOf.js";

describe("entryTextCommitOf", () => {
  it("shows the value again where the text saves nothing", () => {
    assert.deepEqual(entryTextCommitOf({ kind: "invalid" }, "integer", 3), { kind: "reset" });
    assert.deepEqual(entryTextCommitOf({ kind: "nothing" }, "null", null), { kind: "reset" });
  });

  it("keeps a value the text already says", () => {
    assert.deepEqual(entryTextCommitOf({ kind: "value", type: "integer", value: 3 }, "integer", 3), { kind: "kept" });
  });

  it("changes the value or its type to what the text says", () => {
    assert.deepEqual(entryTextCommitOf({ kind: "value", type: "integer", value: 4 }, "integer", 3), {
      kind: "changed",
      type: "integer",
      value: 4,
    });
    assert.deepEqual(entryTextCommitOf({ kind: "value", type: "float", value: 3 }, "integer", 3), {
      kind: "changed",
      type: "float",
      value: 3,
    });
  });
});

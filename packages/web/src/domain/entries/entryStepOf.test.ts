import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { entryStepOf } from "./entryStepOf.js";

describe("entryStepOf", () => {
  it("steps from the number typed, else from the value", () => {
    assert.deepEqual(entryStepOf({ kind: "value", type: "integer", value: 7 }, 3, "integer", 1, false), {
      type: "integer",
      value: 8,
      text: "8",
    });
    assert.deepEqual(entryStepOf({ kind: "invalid" }, 3, "integer", -1, false), { type: "integer", value: 2, text: "2" });
  });

  it("steps ten times as far when large", () => {
    assert.equal(entryStepOf({ kind: "invalid" }, 3, "integer", 1, true)?.value, 13);
  });

  it("does not step without a number", () => {
    assert.equal(entryStepOf({ kind: "invalid" }, ".inf", "float", 1, false), undefined);
    assert.equal(entryStepOf({ kind: "nothing" }, null, "float", 1, false), undefined);
  });
});

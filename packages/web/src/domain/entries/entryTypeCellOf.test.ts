import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FileValueEntry, JsonValue } from "@hydra-ui/core";

import { entryTypeCellOf } from "./entryTypeCellOf.js";

function entry(type: FileValueEntry["type"], value: JsonValue): FileValueEntry {
  return { kind: "value", key: "k", type, value, comment: null };
}

describe("entryTypeCellOf", () => {
  it("shows the type of a value the form can edit", () => {
    assert.deepEqual(entryTypeCellOf(entry("integer", 8)), { kind: "typed", type: "integer" });
    assert.deepEqual(entryTypeCellOf(entry("string", "resnet")), { kind: "typed", type: "string" });
  });

  it("shows no type for ???, an interpolation, or a value the form cannot edit", () => {
    assert.deepEqual(entryTypeCellOf(entry("string", "???")), { kind: "missing" });
    assert.deepEqual(entryTypeCellOf(entry("string", "${model.width}")), { kind: "interpolation" });
    assert.deepEqual(entryTypeCellOf(entry("other", { a: 1 })), { kind: "other" });
  });
});

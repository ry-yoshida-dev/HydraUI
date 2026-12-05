import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FileValueEntry } from "@hydra-ui/core";

import { entryTypeCellOf } from "./entryTypeCellOf.js";
import { typeChoicesOf } from "./typeChoicesOf.js";
import { typePreviewOf } from "./typePreviewOf.js";

describe("typeChoicesOf", () => {
  it("offers every type in order, with the current one and the ones the value cannot become marked", () => {
    assert.deepEqual(typeChoicesOf("8", "string"), [
      { kind: "current", type: "string" },
      { kind: "available", type: "integer", value: 8 },
      { kind: "available", type: "float", value: 8 },
      { kind: "unavailable", type: "boolean" },
      { kind: "available", type: "list", value: [8] },
      { kind: "available", type: "null", value: null },
    ]);
  });

  it("lets null become a string, a list and nothing else but itself", () => {
    assert.deepEqual(
      typeChoicesOf(null, "null").map((choice) => choice.kind),
      ["available", "unavailable", "unavailable", "unavailable", "available", "current"],
    );
  });
});

describe("typePreviewOf", () => {
  it("quotes strings, names empty ones, and shows other values as edited", () => {
    assert.equal(typePreviewOf("8", "string", "empty string"), "'8'");
    assert.equal(typePreviewOf("it's", "string", "empty string"), "'it''s'");
    assert.equal(typePreviewOf("", "string", "empty string"), "empty string");
    assert.equal(typePreviewOf(null, "null", "empty string"), "null");
    assert.equal(typePreviewOf([8], "list", "empty string"), "[8]");
    assert.equal(typePreviewOf(8, "float", "empty string"), "8.0");
  });
});

describe("entryTypeCellOf", () => {
  const entry = (type: FileValueEntry["type"], value: FileValueEntry["value"]): FileValueEntry => ({
    kind: "value",
    key: "k",
    type,
    value,
    comment: null,
  });

  it("gives typed values their type and interpolations, ??? and other values none", () => {
    assert.deepEqual(entryTypeCellOf(entry("integer", 8)), { kind: "typed", type: "integer" });
    assert.deepEqual(entryTypeCellOf(entry("null", null)), { kind: "typed", type: "null" });
    assert.deepEqual(entryTypeCellOf(entry("string", "${a.b}")), { kind: "interpolation" });
    assert.deepEqual(entryTypeCellOf(entry("string", "???")), { kind: "missing" });
    assert.deepEqual(entryTypeCellOf(entry("other", [{ a: 1 }])), { kind: "other" });
  });
});

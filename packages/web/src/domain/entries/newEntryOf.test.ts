import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FileEntry } from "@hydra-ui/core";

import { newEntryOf } from "./newEntryOf.js";
import { fitsNewEntryType, newEntryTypeOf } from "./newEntryTypeOf.js";

const SIBLINGS: readonly FileEntry[] = [{ kind: "value", key: "rate", type: "integer", value: 1, comment: null }];

describe("newEntryTypeOf", () => {
  it("follows what the value reads as until another type it fits is chosen", () => {
    assert.equal(newEntryTypeOf({ key: "a", valueText: "8", chosenType: undefined }), "integer");
    assert.equal(newEntryTypeOf({ key: "a", valueText: "8", chosenType: "string" }), "string");
    assert.equal(newEntryTypeOf({ key: "a", valueText: "x", chosenType: "integer" }), "string");
  });

  it("lets only no value be a key holding keys", () => {
    assert.equal(fitsNewEntryType("", "mapping"), true);
    assert.equal(fitsNewEntryType("1", "mapping"), false);
  });
});

describe("newEntryOf", () => {
  it("adds a value read as its type, or an empty key holding keys", () => {
    assert.deepEqual(newEntryOf({ key: "depth", valueText: "3", chosenType: undefined }, "integer", SIBLINGS), {
      kind: "entry",
      entry: { kind: "value", key: "depth", type: "integer", value: 3, comment: null },
    });
    assert.deepEqual(newEntryOf({ key: "model", valueText: "", chosenType: "mapping" }, "mapping", SIBLINGS), {
      kind: "entry",
      entry: { kind: "mapping", key: "model", comment: null, entries: [] },
    });
  });

  it("tells a key that cannot be added from a value that cannot be read", () => {
    assert.deepEqual(newEntryOf({ key: "rate", valueText: "3", chosenType: undefined }, "integer", SIBLINGS), {
      kind: "keyProblem",
      problem: "duplicate",
    });
    assert.deepEqual(newEntryOf({ key: "depth", valueText: "x", chosenType: undefined }, "integer", SIBLINGS), {
      kind: "invalidValue",
      type: "integer",
    });
  });
});

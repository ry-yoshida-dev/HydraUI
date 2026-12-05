import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigField } from "@hydra-ui/core";

import { shownJsonOf, shownValueOf } from "./shownValueOf.js";

function field(rest: Partial<ConfigField>): ConfigField {
  return {
    kind: "field",
    key: "a",
    path: "a",
    writer: "config",
    type: "integer",
    value: 1,
    choices: [],
    interpolation: undefined,
    interpolationTargets: [],
    resolutionError: undefined,
    isMissing: false,
    ...rest,
  };
}

describe("shownValueOf", () => {
  it("tells missing and empty values in words and floats with a decimal", () => {
    assert.equal(shownValueOf(field({ type: "any", value: null, isMissing: true }), "Empty"), "???");
    assert.equal(shownValueOf(field({ type: "any", value: null }), "Empty"), "Empty");
    assert.equal(shownValueOf(field({ type: "float", value: 2 }), "Empty"), "2.0");
    assert.equal(shownValueOf(field({ type: "float", value: "Infinity" }), "Empty"), ".inf");
    assert.equal(shownValueOf(field({ type: "list", value: [1, 2] }), "Empty"), "[1, 2]");
    assert.equal(shownValueOf(field({ value: 416 }), "Empty"), "416");
  });

  it("shows written values the same way", () => {
    assert.equal(shownJsonOf("???", false, "Empty"), "???");
    assert.equal(shownJsonOf(640, false, "Empty"), "640");
    assert.equal(shownJsonOf(null, false, "Empty"), "Empty");
  });
});

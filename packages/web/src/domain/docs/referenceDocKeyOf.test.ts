import { parseFileDoc, referencesOf, type ConfigReference, type FileDoc } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { referenceDocKeyOf } from "./referenceDocKeyOf.js";

const [TRACKER]: readonly ConfigReference[] = referencesOf([
  { kind: "value", key: "defaults", type: "other", value: [{ "optional tracker": "sort" }, "_self_"], comment: null },
]);

describe("referenceDocKeyOf", () => {
  it("finds a reference by its identity when the heading leaves out the keyword", () => {
    assert.ok(TRACKER !== undefined);
    const doc: FileDoc = parseFileDoc("## tracker\n\nFollows boxes.");
    assert.equal(referenceDocKeyOf(doc, TRACKER), "tracker");
  });

  it("prefers the key as written, and falls back to it without a part", () => {
    assert.ok(TRACKER !== undefined);
    assert.equal(referenceDocKeyOf(parseFileDoc("## optional tracker\n\nA.\n\n## tracker\n\nB."), TRACKER), "optional tracker");
    assert.equal(referenceDocKeyOf(parseFileDoc("## other\n\nC."), TRACKER), "optional tracker");
    assert.equal(referenceDocKeyOf(undefined, TRACKER), "optional tracker");
  });
});

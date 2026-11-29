import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { docPlacementOf } from "./docPlacementOf.js";

describe("docPlacementOf", () => {
  it("reads the placement, or none for the default", () => {
    assert.equal(docPlacementOf("split"), "split");
    assert.equal(docPlacementOf(null), undefined);
    assert.equal(docPlacementOf(""), undefined);
  });

  it("refuses names that are no placement", () => {
    assert.throws(() => docPlacementOf("left"), TypeError);
  });
});

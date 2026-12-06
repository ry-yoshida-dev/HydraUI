import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { passesFilter } from "./passesFilter.js";

describe("passesFilter", () => {
  it("lets everything through a blank filter", () => {
    assert.equal(passesFilter("anything", ""), true);
    assert.equal(passesFilter("anything", "  "), true);
  });

  it("lets through only text containing the filter, ignoring case", () => {
    assert.equal(passesFilter("depth_multiple", "DEPTH"), true);
    assert.equal(passesFilter("width", "depth"), false);
  });
});

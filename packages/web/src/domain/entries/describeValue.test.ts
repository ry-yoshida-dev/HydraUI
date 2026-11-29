import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { describeValue } from "./describeValue.js";

describe("describeValue", () => {
  it("writes lists and mappings the way YAML reads them inline", () => {
    assert.equal(describeValue([{ backbone: "resnet" }, "_self_"]), "backbone: resnet, _self_");
    assert.equal(describeValue({ size: [1, 2], name: null }), "size: 1, 2, name: null");
  });

  it("writes scalars as text", () => {
    assert.equal(describeValue(0.5), "0.5");
    assert.equal(describeValue("text"), "text");
  });
});

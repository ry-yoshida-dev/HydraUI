import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { docKeyOf } from "./docKeyOf.js";

describe("docKeyOf", () => {
  it("joins the path of a key from the top of the file", () => {
    assert.equal(docKeyOf([], "lr"), "lr");
    assert.equal(docKeyOf(["train", "optimizer"], "lr"), "train.optimizer.lr");
  });
});

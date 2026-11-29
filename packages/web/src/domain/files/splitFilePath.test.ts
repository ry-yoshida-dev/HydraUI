import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { splitFilePath } from "./splitFilePath.js";

describe("splitFilePath", () => {
  it("splits at the last slash, keeping it on the folder", () => {
    assert.deepEqual(splitFilePath("detector/backbone/cspdarknet.yaml"), { folder: "detector/backbone/", name: "cspdarknet.yaml" });
  });

  it("gives an empty folder for a file at the top", () => {
    assert.deepEqual(splitFilePath("config.yaml"), { folder: "", name: "config.yaml" });
  });
});

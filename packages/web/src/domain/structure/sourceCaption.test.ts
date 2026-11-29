import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sourceCaption } from "./sourceCaption.js";

describe("sourceCaption", () => {
  it("writes the directory when it tells where the content goes", () => {
    assert.equal(sourceCaption({ name: "vit.yaml", folder: "model/", placement: undefined }), "model/");
  });

  it("writes group@package when the content goes elsewhere", () => {
    assert.equal(sourceCaption({ name: "file.yaml", folder: "sink/", placement: "output" }), "sink@output");
    assert.equal(sourceCaption({ name: "file.yaml", folder: "sink/", placement: "" }), "sink@_global_");
  });
});

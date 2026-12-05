import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileDraft } from "@hydra-ui/core";

import { checkedNameOf } from "./checkedNameOf.js";

describe("checkedNameOf", () => {
  const draft = new FileDraft([
    { kind: "value", key: "defaults", type: "other", value: [{ "sink@output": "file" }, "_self_"], comment: null },
  ]);

  it("names a key by itself", () => {
    assert.deepEqual(checkedNameOf({ kind: "key", key: "rate" }, draft), { kind: "key", name: "rate" });
  });

  it("names a reference by the key its config is placed at, or by its key once it is gone", () => {
    assert.deepEqual(checkedNameOf({ kind: "reference", key: "sink@output" }, draft), { kind: "reference", name: "output" });
    assert.deepEqual(checkedNameOf({ kind: "reference", key: "source" }, draft), { kind: "reference", name: "source" });
  });
});

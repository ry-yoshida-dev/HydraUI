import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileDraft, type FileEntry } from "@hydra-ui/core";

import { withoutChecked } from "./withoutChecked.js";

describe("withoutChecked", () => {
  it("deletes the keys checked in the level and the references checked", () => {
    const draft = new FileDraft([
      { kind: "value", key: "defaults", type: "other", value: [{ "sink@output": "file" }, { source: "camera" }, "_self_"], comment: null },
      {
        kind: "mapping",
        key: "model",
        comment: null,
        entries: [
          { kind: "value", key: "depth", type: "integer", value: 2, comment: null },
          { kind: "value", key: "width", type: "integer", value: 3, comment: null },
        ],
      },
    ]);
    const deleted = withoutChecked(
      draft,
      [
        { kind: "key", key: "depth" },
        { kind: "reference", key: "source" },
      ],
      ["model"],
    );
    assert.deepEqual(
      deleted.entriesAt(["model"])?.map((entry: FileEntry) => entry.key),
      ["width"],
    );
    assert.deepEqual(
      deleted.references.map((reference) => reference.key),
      ["sink@output"],
    );
  });
});

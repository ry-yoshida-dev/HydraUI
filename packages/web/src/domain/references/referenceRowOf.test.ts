import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { referencesOf, type ConfigReference } from "@hydra-ui/core";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { referenceRowOf } from "./referenceRowOf.js";

function referenceOf(item: Readonly<Record<string, string | readonly string[]>>): ConfigReference {
  const [reference] = referencesOf([{ kind: "value", key: "defaults", type: "other", value: [item], comment: null }]);
  if (reference === undefined) {
    throw new RangeError("The defaults list holds no reference");
  }
  return reference;
}

describe("referenceRowOf", () => {
  it("offers the files of the folder", () => {
    assert.deepEqual(referenceRowOf(referenceOf({ sink: "file" }), ["file", "kafka"], englishExplorerLabels), {
      files: "file.yaml",
      choices: ["file", "kafka"],
      fixedReason: undefined,
    });
  });

  it("still offers a file missing from the folder, first", () => {
    assert.deepEqual(referenceRowOf(referenceOf({ sink: "gone" }), ["file"], englishExplorerLabels).choices, ["gone", "file"]);
  });

  it("fixes a reference selecting several files, saying why", () => {
    const row = referenceRowOf(referenceOf({ sink: ["file", "kafka"] }), ["file", "kafka"], englishExplorerLabels);
    assert.equal(row.files, "file.yaml, kafka.yaml");
    assert.deepEqual(row.choices, []);
    assert.equal(row.fixedReason, englishExplorerLabels.severalOptions(["file.yaml", "kafka.yaml"]));
  });
});

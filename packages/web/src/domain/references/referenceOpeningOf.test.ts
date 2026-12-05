import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { referencesOf, type ConfigReference } from "@hydra-ui/core";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { referenceOpeningOf } from "./referenceOpeningOf.js";

function referenceOf(item: Readonly<Record<string, string | readonly string[]>>): ConfigReference {
  const [reference] = referencesOf([{ kind: "value", key: "defaults", type: "other", value: [item], comment: null }]);
  if (reference === undefined) {
    throw new RangeError("The defaults list holds no reference");
  }
  return reference;
}

describe("referenceOpeningOf", () => {
  const files: ReadonlySet<string> = new Set(["sink/file.yaml"]);
  const opened: string[] = [];
  const open = (path: string): void => {
    opened.push(path);
  };

  it("opens the file of the option chosen", () => {
    const opening = referenceOpeningOf(referenceOf({ sink: "file" }), "sink", files, open, englishExplorerLabels);
    assert.equal(opening.kind, "available");
    opening.open();
    assert.deepEqual(opened, ["sink/file.yaml"]);
  });

  it("says why a file cannot be opened", () => {
    const labels = englishExplorerLabels;
    assert.deepEqual(referenceOpeningOf(referenceOf({ sink: ["file", "db"] }), "sink", files, open, labels), {
      kind: "unavailable",
      reason: labels.severalOptions(["file", "db"]),
    });
    assert.deepEqual(referenceOpeningOf(referenceOf({ sink: "file" }), "sink", files, undefined, labels), {
      kind: "unavailable",
      reason: labels.cannotOpenHere,
    });
    assert.deepEqual(referenceOpeningOf(referenceOf({ sink: "db" }), "sink", files, open, labels), {
      kind: "unavailable",
      reason: labels.referenceFileMissing("sink/db.yaml"),
    });
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { englishExplorerLabels } from "./englishExplorerLabels.js";
import { explorerLabelsOf } from "./explorerLabelsOf.js";
import { japaneseExplorerLabels } from "./japaneseExplorerLabels.js";

describe("explorerLabelsOf", () => {
  it("gives the text of the language asked for", () => {
    assert.deepEqual(explorerLabelsOf("ja", undefined), japaneseExplorerLabels);
    assert.deepEqual(explorerLabelsOf("en", undefined), englishExplorerLabels);
  });

  it("replaces the entries given and keeps the rest", () => {
    const labels = explorerLabelsOf("en", { save: "Write" });
    assert.equal(labels.save, "Write");
    assert.equal(labels.cancel, englishExplorerLabels.cancel);
  });

  it("gives every language the same entries", () => {
    assert.deepEqual(Object.keys(japaneseExplorerLabels).sort(), Object.keys(englishExplorerLabels).sort());
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { EditSummaryWords } from "./EditSummaryWords.js";
import { formatEditSummary } from "./formatEditSummary.js";

const WORDS: EditSummaryWords = {
  addedSummary: (key: string) => `+${key}`,
  removedSummary: (keys: readonly string[]) => `-${keys.join("|")}`,
  severalSummary: (count: number) => `${count}x`,
};

describe("formatEditSummary", () => {
  it("writes values and files as before → after, leaving out a before not read", () => {
    assert.equal(formatEditSummary({ kind: "value", key: "lr", before: 0.1, after: 0.2 }, WORDS), "lr: 0.1 → 0.2");
    assert.equal(formatEditSummary({ kind: "value", key: "lr", before: undefined, after: 0.2 }, WORDS), "lr: 0.2");
    assert.equal(formatEditSummary({ kind: "option", name: "model", before: "vit", after: "resnet" }, WORDS), "model: vit → resnet");
  });

  it("names other changes in the words given", () => {
    assert.equal(formatEditSummary({ kind: "added", key: "a.b" }, WORDS), "+a.b");
    assert.equal(formatEditSummary({ kind: "removed", keys: ["a", "b"] }, WORDS), "-a|b");
    assert.equal(formatEditSummary({ kind: "several", count: 3 }, WORDS), "3x");
  });
});

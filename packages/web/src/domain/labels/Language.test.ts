import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectLanguage } from "./Language.js";

describe("detectLanguage", () => {
  it("takes the most preferred language with text, by its primary tag", () => {
    assert.equal(detectLanguage(["ja-JP", "en-US"]), "ja");
    assert.equal(detectLanguage(["fr-FR", "EN-gb", "ja"]), "en");
  });

  it("falls back to English", () => {
    assert.equal(detectLanguage(["fr", "de"]), "en");
    assert.equal(detectLanguage([]), "en");
  });
});

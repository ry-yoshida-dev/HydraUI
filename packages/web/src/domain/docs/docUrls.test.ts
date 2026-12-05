import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isEmbeddedImage, isOutsideLink } from "./docUrls.js";

describe("isOutsideLink", () => {
  it("accepts web pages and mail addresses", () => {
    assert.equal(isOutsideLink("https://hydra.cc"), true);
    assert.equal(isOutsideLink("HTTP://example.com"), true);
    assert.equal(isOutsideLink("mailto:a@example.com"), true);
  });

  it("refuses relative links and other schemes", () => {
    assert.equal(isOutsideLink("../model/vit.md"), false);
    assert.equal(isOutsideLink("javascript:alert(1)"), false);
    assert.equal(isOutsideLink("file:///etc/passwd"), false);
  });
});

describe("isEmbeddedImage", () => {
  it("accepts only images carried as data URLs", () => {
    assert.equal(isEmbeddedImage("data:image/png;base64,AAAA"), true);
    assert.equal(isEmbeddedImage("https://example.com/track.png"), false);
    assert.equal(isEmbeddedImage("//example.com/a.png"), false);
    assert.equal(isEmbeddedImage("data:text/html,<b>x</b>"), false);
    assert.equal(isEmbeddedImage("diagram.png"), false);
  });
});

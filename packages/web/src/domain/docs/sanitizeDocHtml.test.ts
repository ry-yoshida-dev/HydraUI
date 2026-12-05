import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sanitizeDocHtml } from "./sanitizeDocHtml.js";

describe("sanitizeDocHtml", () => {
  it("gives nothing where no DOM can sanitize the HTML, rather than the HTML unsanitized", () => {
    assert.equal(sanitizeDocHtml('<img src="https://example.com/a.png"><script>alert(1)</script>'), "");
  });
});

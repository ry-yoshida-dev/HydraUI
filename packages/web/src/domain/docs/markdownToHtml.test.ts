import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { markdownToHtml } from "./markdownToHtml.js";

describe("markdownToHtml", () => {
  it("converts headings, tables and images", () => {
    const html: string = markdownToHtml("# Title\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n![IoU](data:image/png;base64,AA)");
    assert.match(html, /<h1>Title<\/h1>/);
    assert.match(html, /<table>[\s\S]*<td>1<\/td>/);
    assert.match(html, /<img src="data:image\/png;base64,AA" alt="IoU">/);
  });

  it("draws task list boxes as marks rather than inputs", () => {
    const html: string = markdownToHtml("- [x] done\n- [ ] open");
    assert.doesNotMatch(html, /<input/);
    assert.match(html, /<span class="hui-task" data-checked="true">☑<\/span>/);
    assert.match(html, /data-checked="false">☐/);
  });
});

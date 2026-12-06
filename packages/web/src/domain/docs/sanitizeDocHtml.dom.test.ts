import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { JSDOM } from "jsdom";

// The page the explanation is shown in; DOMPurify takes it up when first imported, so it is set up before the import.
const page = new JSDOM("<!DOCTYPE html>");
Object.defineProperty(globalThis, "window", { value: page.window, configurable: true });
Object.defineProperty(globalThis, "document", { value: page.window.document, configurable: true });

let sanitize: (html: string) => string = () => "";

before(async () => {
  ({ sanitizeDocHtml: sanitize } = await import("./sanitizeDocHtml.js"));
});

after(() => {
  page.window.close();
});

function fragmentOf(html: string): DocumentFragment {
  const template: HTMLTemplateElement = document.createElement("template");
  template.innerHTML = html;
  return template.content;
}

describe("sanitizeDocHtml with a DOM", () => {
  it("removes scripts and event handlers", () => {
    const html: string = sanitize(
      '<p onclick="alert(1)">Text<script>alert(2)</script></p><img src="data:image/png;base64,AA" onerror="alert(3)">',
    );
    const fragment: DocumentFragment = fragmentOf(html);
    assert.equal(fragment.querySelector("script") === null, true);
    assert.equal(fragment.querySelector("p")?.textContent, "Text");
    assert.equal(fragment.querySelector("p")?.hasAttribute("onclick"), false);
    assert.equal(fragment.querySelector("img")?.hasAttribute("onerror"), false);
  });

  it("keeps images carried as data: URLs and removes the rest", () => {
    const fragment: DocumentFragment = fragmentOf(
      sanitize(
        '<img alt="kept" src="data:image/png;base64,AA"><img alt="remote" src="https://example.com/a.png"><img alt="relative" src="a.png">',
      ),
    );
    assert.deepEqual(
      [...fragment.querySelectorAll("img")].map((image: Element) => image.getAttribute("alt")),
      ["kept"],
    );
  });

  it("keeps links to web pages and mail addresses, and strips relative and script links", () => {
    const fragment: DocumentFragment = fragmentOf(
      sanitize(
        '<a href="https://example.com">s</a><a href="http://example.com">h</a><a href="mailto:a@example.com">m</a>' +
          '<a href="other.md">r</a><a href="javascript:alert(1)">j</a>',
      ),
    );
    assert.deepEqual(
      [...fragment.querySelectorAll("a")].map((link: Element) => [link.textContent, link.getAttribute("href")]),
      [
        ["s", "https://example.com"],
        ["h", "http://example.com"],
        ["m", "mailto:a@example.com"],
        ["r", null],
        ["j", null],
      ],
    );
  });

  it("drops SVG, MathML, styles and forms", () => {
    const fragment: DocumentFragment = fragmentOf(
      sanitize(
        '<svg><circle r="1"></circle></svg><math><mi>x</mi></math><style>p { color: red }</style>' +
          '<form><input name="a"><button>Go</button></form><p style="color: red">Text</p>',
      ),
    );
    for (const selector of ["svg", "math", "style", "form", "input", "button"]) {
      assert.equal(fragment.querySelector(selector) === null, true, `${selector} is kept`);
    }
    assert.equal(fragment.querySelector("p")?.hasAttribute("style"), false);
  });
});

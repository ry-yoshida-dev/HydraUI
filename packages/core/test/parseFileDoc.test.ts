import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseFileDoc, unmatchedDocSections, type DocSection, type FileDoc } from "../src/index.js";

describe("parseFileDoc", () => {
  it("splits the part about the file from the parts about keys", () => {
    const doc: FileDoc = parseFileDoc(
      ["# YOLO", "", "About the file.", "", "## `thresholds.iou` Overlap", "", "Drops boxes.", "", "## backbone", "Pick one."].join("\n"),
    );
    assert.equal(doc.overview, "# YOLO\n\nAbout the file.");
    assert.deepEqual(doc.sections.get("thresholds.iou"), { key: "thresholds.iou", title: "Overlap", markdown: "Drops boxes." });
    assert.deepEqual(doc.sections.get("backbone"), { key: "backbone", title: null, markdown: "Pick one." });
  });

  it("keeps headings inside fenced code blocks as text", () => {
    const doc: FileDoc = parseFileDoc(["## `score`", "```markdown", "## not a key", "```", "Done."].join("\n"));
    assert.deepEqual([...doc.sections.keys()], ["score"]);
    assert.equal(doc.sections.get("score")?.markdown, "```markdown\n## not a key\n```\nDone.");
  });

  it("ends a key's part at a level-1 heading and keeps the first part of a repeated key", () => {
    const doc: FileDoc = parseFileDoc(["## score", "First.", "## score", "Second.", "# Notes", "More."].join("\n"));
    assert.equal(doc.sections.get("score")?.markdown, "First.");
    assert.deepEqual(doc.duplicateSections, [{ key: "score", title: null, markdown: "Second." }]);
    assert.equal(doc.overview, "# Notes\nMore.");
  });

  it("closes a fence only on a fence line of its own", () => {
    const doc: FileDoc = parseFileDoc(["## a", "```", "## not a key", "```js", "## still code", "```", "## b", "Text."].join("\n"));
    assert.deepEqual([...doc.sections.keys()], ["a", "b"]);
    assert.equal(doc.sections.get("a")?.markdown, "```\n## not a key\n```js\n## still code\n```");
    assert.deepEqual([...parseFileDoc("````\n```\n## x\n````\n## y").sections.keys()], ["y"]);
  });

  it("reads setext headings, and only after a paragraph", () => {
    const doc: FileDoc = parseFileDoc(
      ["Detector", "========", "About it.", "", "`score` Minimum", "---", "Drops boxes.", "", "---", "Rule."].join("\n"),
    );
    assert.equal(doc.overview, "Detector\n========\nAbout it.");
    assert.deepEqual(doc.sections.get("score"), { key: "score", title: "Minimum", markdown: "Drops boxes.\n\n---\nRule." });
    assert.deepEqual([...parseFileDoc("- item\n---").sections.keys()], []);
  });

  it("reads closing hashes, tabs and trailing space, and no heading without a space", () => {
    const doc: FileDoc = parseFileDoc(["##key", "##\t`k`\tTitle ##  ", "x", "## C#", "y", "#", "z"].join("\n"));
    assert.equal(doc.overview, "##key\n#\nz");
    assert.deepEqual(doc.sections.get("k"), { key: "k", title: "Title", markdown: "x" });
    assert.equal(doc.sections.get("C#")?.markdown, "y");
    assert.equal(doc.sections.size, 2);
  });

  it("finds parts naming no key", () => {
    const doc: FileDoc = parseFileDoc("## score\nA.\n## thresholds.iou Overlap\nB.");
    assert.deepEqual(
      unmatchedDocSections(doc, new Set(["score", "thresholds.iou"])).map((section: DocSection) => section.key),
      ["thresholds.iou Overlap"],
    );
  });

  it("has no overview when the text starts with a key", () => {
    assert.equal(parseFileDoc("## score\nText.").overview, null);
    assert.equal(parseFileDoc("").sections.size, 0);
  });
});

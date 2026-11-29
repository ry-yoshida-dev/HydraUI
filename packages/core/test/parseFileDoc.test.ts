import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseFileDoc, type FileDoc } from "../src/index.js";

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
    assert.equal(doc.overview, "# Notes\nMore.");
  });

  it("has no overview when the text starts with a key", () => {
    assert.equal(parseFileDoc("## score\nText.").overview, null);
    assert.equal(parseFileDoc("").sections.size, 0);
  });
});

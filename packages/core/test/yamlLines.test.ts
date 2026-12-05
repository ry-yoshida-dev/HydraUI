import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { splitYamlLines } from "../src/yaml/splitYamlLines.js";
import type { YamlLine } from "../src/yaml/YamlLine.js";
import type { YamlToken } from "../src/yaml/YamlToken.js";

function kinds(line: YamlLine | undefined): readonly string[] {
  return (line?.tokens ?? []).map((token: YamlToken) => `${token.kind}:${token.text}`);
}

describe("splitYamlLines", () => {
  it("gives each line the depth of its block", () => {
    const lines: readonly YamlLine[] = splitYamlLines(
      [
        "defaults:",
        "  - backbone: cspdarknet",
        "",
        "thresholds:",
        "  score: 0.25",
        "  per_class:",
        "    person: ${..score}",
        "name: yolo",
        "",
      ].join("\n"),
    );
    assert.deepEqual(
      lines.map((line: YamlLine) => [line.number, line.level]),
      [
        [1, 0],
        [2, 1],
        [3, 0],
        [4, 0],
        [5, 1],
        [6, 1],
        [7, 2],
        [8, 0],
      ],
    );
  });

  it("splits keys, list markers, scalars and comments", () => {
    const lines: readonly YamlLine[] = splitYamlLines(
      [
        "  - sink@output: overlay # placed elsewhere",
        "seed: 7",
        "is_enabled: true",
        "checkpoint: ???",
        "title: ${detector.name} @ ${detector.input_size}px",
        'uri: "rtsp://camera.local/stream#1"',
        "# @package _global_",
        "classes: [person, car]",
        "title: don't panic # note",
        "quote: 'it''s # inside' # after",
        "list: [a, 'b # c'] # end",
      ].join("\n"),
    );
    assert.deepEqual(kinds(lines[0]), [
      "punctuation:- ",
      "key:sink@output",
      "punctuation::",
      "space: ",
      "string:overlay",
      "space: ",
      "comment:# placed elsewhere",
    ]);
    assert.deepEqual(kinds(lines[1]), ["key:seed", "punctuation::", "space: ", "number:7"]);
    assert.deepEqual(kinds(lines[2]), ["key:is_enabled", "punctuation::", "space: ", "literal:true"]);
    assert.deepEqual(kinds(lines[3]), ["key:checkpoint", "punctuation::", "space: ", "missing:???"]);
    assert.deepEqual(kinds(lines[4]), [
      "key:title",
      "punctuation::",
      "space: ",
      "interpolation:${detector.name} @ ${detector.input_size}px",
    ]);
    assert.deepEqual(kinds(lines[5]), ["key:uri", "punctuation::", "space: ", 'string:"rtsp://camera.local/stream#1"']);
    assert.deepEqual(kinds(lines[6]), ["comment:# @package _global_"]);
    assert.deepEqual(kinds(lines[7]), ["key:classes", "punctuation::", "space: ", "string:[person, car]"]);
    assert.deepEqual(kinds(lines[8]), ["key:title", "punctuation::", "space: ", "string:don't panic", "space: ", "comment:# note"]);
    assert.deepEqual(kinds(lines[9]), ["key:quote", "punctuation::", "space: ", "string:'it''s # inside'", "space: ", "comment:# after"]);
    assert.deepEqual(kinds(lines[10]), ["key:list", "punctuation::", "space: ", "string:[a, 'b # c']", "space: ", "comment:# end"]);
  });

  it("keeps the text of every line after its indentation", () => {
    const text: string = "a:\n  - _target_: x.Focal\n    weight: 1.0  # strong\n  - http://example.com\n";
    const lines: readonly YamlLine[] = splitYamlLines(text);
    assert.deepEqual(
      lines.map((line: YamlLine) => line.tokens.map((token: YamlToken) => token.text).join("")),
      ["a:", "- _target_: x.Focal", "weight: 1.0  # strong", "- http://example.com"],
    );
    assert.deepEqual(
      lines.map((line: YamlLine) => line.level),
      [0, 1, 2, 1],
    );
  });

  it("gives an empty text one empty line", () => {
    assert.deepEqual(splitYamlLines(""), [{ number: 1, level: 0, tokens: [] }]);
  });

  it("takes every space after a list marker as part of it", () => {
    const [line] = splitYamlLines("-   db: mysql");
    assert.deepEqual(line?.tokens, [
      { kind: "punctuation", text: "-   " },
      { kind: "key", text: "db" },
      { kind: "punctuation", text: ":" },
      { kind: "space", text: " " },
      { kind: "string", text: "mysql" },
    ]);
  });
});

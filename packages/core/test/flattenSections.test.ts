import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigField } from "../src/document/ConfigField.js";
import type { ConfigSection } from "../src/document/ConfigSection.js";
import { flattenSections } from "../src/document/flattenSections.js";

function field(path: string): ConfigField {
  return {
    kind: "field",
    key: path.split(".").at(-1) ?? path,
    path,
    type: "integer",
    value: 1,
    choices: [],
    interpolation: undefined,
    resolutionError: undefined,
    isMissing: false,
  };
}

const ROOT: ConfigSection = {
  kind: "section",
  key: "",
  path: "",
  children: [
    field("seed"),
    {
      kind: "section",
      key: "model",
      path: "model",
      children: [
        { kind: "section", key: "backbone", path: "model.backbone", children: [field("model.backbone.width")] },
        field("model.depth"),
      ],
    },
    { kind: "section", key: "empty", path: "empty", children: [] },
  ],
};

describe("flattenSections", () => {
  it("lists each section with its own fields before its subsections", () => {
    assert.deepEqual(
      flattenSections(ROOT).map((flat) => [flat.section.path, flat.fields.map((item) => item.path)]),
      [
        ["", ["seed"]],
        ["model", ["model.depth"]],
        ["model.backbone", ["model.backbone.width"]],
        ["empty", []],
      ],
    );
  });

  it("tells the depth and the sections above each section", () => {
    assert.deepEqual(
      flattenSections(ROOT).map((flat) => [flat.section.path, flat.depth, flat.ancestors]),
      [
        ["", 0, []],
        ["model", 1, []],
        ["model.backbone", 2, ["model"]],
        ["empty", 1, []],
      ],
    );
  });
});

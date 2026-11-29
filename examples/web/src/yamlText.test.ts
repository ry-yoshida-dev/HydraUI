import type { ConfigField, ConfigSection } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { yamlText } from "./yamlText.js";

function field(key: string, changes: Partial<ConfigField>): ConfigField {
  return {
    kind: "field",
    key,
    path: key,
    type: "string",
    value: null,
    choices: [],
    interpolation: undefined,
    resolutionError: undefined,
    isMissing: false,
    ...changes,
  };
}

describe("yamlText", () => {
  it("indents nested sections", () => {
    const root: ConfigSection = {
      kind: "section",
      key: "",
      path: "",
      children: [{ kind: "section", key: "model", path: "model", children: [field("depth", { type: "integer", value: 12 })] }],
    };
    assert.equal(yamlText(root), "model:\n  depth: 12");
  });

  it("writes whole floats with a decimal, interpolations as written and missing values as ???", () => {
    const root: ConfigSection = {
      kind: "section",
      key: "",
      path: "",
      children: [
        field("lr", { type: "float", value: 1 }),
        field("name", { value: "vit", interpolation: "${model.name}" }),
        field("data", { isMissing: true }),
      ],
    };
    assert.equal(yamlText(root), "lr: 1.0\nname: ${model.name}\ndata: ???");
  });

  it("quotes strings YAML would read as another type", () => {
    const root: ConfigSection = {
      kind: "section",
      key: "",
      path: "",
      children: [
        field("plain", { value: "resnet" }),
        field("number", { value: "32" }),
        field("flag", { value: "true" }),
        field("empty", { value: "" }),
      ],
    };
    assert.equal(yamlText(root), 'plain: resnet\nnumber: "32"\nflag: "true"\nempty: ""');
  });
});

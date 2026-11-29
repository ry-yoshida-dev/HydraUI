import type { ConfigSource } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { configPathsOf } from "./configPathsOf.js";

const SOURCES: ConfigSource = {
  configPath: "config",
  file: "config.yaml",
  group: null,
  package: "",
  children: [
    { configPath: "sink/file", file: "sink/file.yaml", group: "sink", package: "input", children: [] },
    {
      configPath: "model/vit",
      file: "model/vit.yaml",
      group: "model",
      package: "model",
      children: [{ configPath: "sink/file", file: "sink/file.yaml", group: "sink", package: "output", children: [] }],
    },
    { configPath: "schema", file: null, group: null, package: "", children: [] },
  ],
};

describe("configPathsOf", () => {
  it("finds every config written in the file, however deep", () => {
    assert.deepEqual([...configPathsOf(SOURCES, "model/vit.yaml")], ["model/vit"]);
    assert.deepEqual([...configPathsOf(SOURCES, "sink/file.yaml")], ["sink/file"]);
  });

  it("finds nothing for no file or a file not loaded", () => {
    assert.equal(configPathsOf(SOURCES, undefined).size, 0);
    assert.equal(configPathsOf(SOURCES, "unused.yaml").size, 0);
  });
});

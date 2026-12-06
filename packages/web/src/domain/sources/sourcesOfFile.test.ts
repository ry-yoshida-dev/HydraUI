import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigSource } from "@hydra-ui/core";

import { sourcesOfFile } from "./sourcesOfFile.js";

const source = (configPath: string, file: string | null, packageName: string, children: readonly ConfigSource[] = []): ConfigSource => ({
  configPath,
  file,
  group: null,
  package: packageName,
  children,
});

const ROOT: ConfigSource = source("config", "config.yaml", "", [
  source("sink/file", "sink/file.yaml", "input"),
  source("model/vit", "model/vit.yaml", "model", [source("sink/file", "sink/file.yaml", "output")]),
  source("schema", null, ""),
]);

describe("sourcesOfFile", () => {
  it("finds every config written in the file, however deep, in Hydra's order", () => {
    assert.deepEqual(
      sourcesOfFile(ROOT, "sink/file.yaml").map((found: ConfigSource) => found.package),
      ["input", "output"],
    );
    assert.deepEqual(
      sourcesOfFile(ROOT, "config.yaml").map((found: ConfigSource) => found.configPath),
      ["config"],
    );
  });

  it("finds nothing for a file not loaded", () => {
    assert.deepEqual(sourcesOfFile(ROOT, "unused.yaml"), []);
  });
});

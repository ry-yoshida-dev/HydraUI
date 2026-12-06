import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigSource } from "../src/document/ConfigSource.js";
import { labelSource } from "../src/document/labelSource.js";

function source(configPath: string, file: string | null, group: string | null, packageName: string): ConfigSource {
  return { configPath, file, group, package: packageName, children: [] };
}

describe("labelSource", () => {
  it("names a config by its file and the last directory of its group", () => {
    assert.deepEqual(
      labelSource(source("detector/backbone/cspdarknet", "detector/backbone/cspdarknet.yaml", "detector/backbone", "detector.backbone")),
      {
        name: "cspdarknet.yaml",
        folder: "backbone/",
        placement: undefined,
      },
    );
    assert.deepEqual(labelSource(source("config", "config.yaml", null, "")), { name: "config.yaml", folder: "", placement: undefined });
  });

  it("tells where the content goes when the directory does not", () => {
    assert.equal(labelSource(source("sink/overlay", "sink/overlay.yaml", "sink", "output")).placement, "output");
    assert.equal(labelSource(source("experiment/night_traffic", "experiment/night_traffic.yaml", "experiment", "")).placement, "");
  });

  it("names a config that is not a file by its config name", () => {
    assert.equal(labelSource(source("runtime_schema", null, null, "runtime")).name, "runtime_schema");
  });
});

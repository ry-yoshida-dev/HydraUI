import type { ConfigSource } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sourceTrailOf } from "./sourceTrailOf.js";

const source = (configPath: string, children: readonly ConfigSource[] = []): ConfigSource => ({
  configPath,
  file: `${configPath}.yaml`,
  group: null,
  package: "",
  children,
});
const ROOT: ConfigSource = source("config", [source("detector/yolo", [source("detector/backbone/cspdarknet")]), source("source/file")]);

describe("sourceTrailOf", () => {
  it("lists the configs from the primary config down to the one found", () => {
    assert.deepEqual(
      sourceTrailOf(ROOT, "detector/backbone/cspdarknet")?.map((found: ConfigSource) => found.configPath),
      ["config", "detector/yolo", "detector/backbone/cspdarknet"],
    );
    assert.deepEqual(
      sourceTrailOf(ROOT, "config")?.map((found: ConfigSource) => found.configPath),
      ["config"],
    );
  });

  it("finds nothing for a config path not in the map", () => {
    assert.equal(sourceTrailOf(ROOT, "missing"), undefined);
  });
});

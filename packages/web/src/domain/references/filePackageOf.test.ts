import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigSource } from "@hydra-ui/core";

import { filePackageOf } from "./filePackageOf.js";

const source = (file: string, packageName: string, children: readonly ConfigSource[] = []): ConfigSource => ({
  configPath: file.replace(/\.yaml$/, ""),
  file,
  group: null,
  package: packageName,
  children,
});

const ROOT: ConfigSource = source("config.yaml", "", [
  source("trainer/default.yaml", "trainer", [source("trainer/logger/tensorboard.yaml", "trainer.logger")]),
  source("db/mysql.yaml", "source"),
]);

describe("filePackageOf", () => {
  it("finds where a loaded file is merged", () => {
    assert.equal(filePackageOf(ROOT, "config.yaml"), "");
    assert.equal(filePackageOf(ROOT, "trainer/logger/tensorboard.yaml"), "trainer.logger");
    assert.equal(filePackageOf(ROOT, "db/mysql.yaml"), "source");
  });

  it("finds nothing for a file the config does not load", () => {
    assert.equal(filePackageOf(ROOT, "db/sqlite.yaml"), undefined);
  });
});

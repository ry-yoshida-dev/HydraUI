import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigSource } from "../src/document/ConfigSource.js";
import { labelSource } from "../src/document/labelSource.js";
import { buildFileTree } from "../src/files/buildFileTree.js";
import type { FileTreeNode } from "../src/files/FileTreeNode.js";

function outline(entries: readonly FileTreeNode[]): readonly string[] {
  return entries.flatMap((entry: FileTreeNode): readonly string[] => [
    `${entry.path}${entry.kind === "directory" ? "/" : ""} ${entry.isInUse ? "in use" : "unused"}`,
    ...(entry.kind === "directory" ? outline(entry.children) : []),
  ]);
}

describe("buildFileTree", () => {
  it("nests files under their directories, files before directories", () => {
    const tree: readonly FileTreeNode[] = buildFileTree([
      { path: "config.yaml", isInUse: true },
      { path: "tracker/bytetrack.yaml", isInUse: true },
      { path: "tracker/reid/osnet.yaml", isInUse: false },
      { path: "tracker/motion/kalman.yaml", isInUse: true },
      { path: "tracker/deepsort.yaml", isInUse: false },
    ]);
    assert.deepEqual(outline(tree), [
      "config.yaml in use",
      "tracker/ in use",
      "tracker/bytetrack.yaml in use",
      "tracker/deepsort.yaml unused",
      "tracker/motion/ in use",
      "tracker/motion/kalman.yaml in use",
      "tracker/reid/ unused",
      "tracker/reid/osnet.yaml unused",
    ]);
  });

  it("marks a directory unused when nothing below it is used", () => {
    const [experiment] = buildFileTree([
      { path: "experiment/fast_preview.yaml", isInUse: false },
      { path: "experiment/night_traffic.yaml", isInUse: false },
    ]);
    assert.ok(experiment?.kind === "directory");
    assert.equal(experiment.isInUse, false);
    assert.equal(experiment.children.length, 2);
  });

  it("gives an empty tree for no files", () => {
    assert.deepEqual(buildFileTree([]), []);
  });
});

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

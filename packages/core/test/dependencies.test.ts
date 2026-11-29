import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigDependency } from "../src/document/ConfigDependency.js";
import type { DependencyLink } from "../src/document/DependencyLink.js";
import { linkDependencies } from "../src/document/linkDependencies.js";

function dependency(configPath: string, targetConfigPath: string, key: string): ConfigDependency {
  return { configPath, targetConfigPath, key, targetKey: `${key}.target` };
}

describe("linkDependencies", () => {
  it("joins each pair of configs once, keeping the order and direction of the dependencies", () => {
    const name: ConfigDependency = dependency("config", "detector/yolo", "run.name");
    const title: ConfigDependency = dependency("config", "detector/yolo", "visualization.title");
    const width: ConfigDependency = dependency("source/file", "detector/yolo", "source.resize.width");
    const back: ConfigDependency = dependency("detector/yolo", "config", "detector.name");
    const links: readonly DependencyLink[] = linkDependencies([name, width, title, back]);
    assert.deepEqual(links, [
      { configPath: "config", targetConfigPath: "detector/yolo", dependencies: [name, title] },
      { configPath: "source/file", targetConfigPath: "detector/yolo", dependencies: [width] },
      { configPath: "detector/yolo", targetConfigPath: "config", dependencies: [back] },
    ]);
  });

  it("links nothing without dependencies", () => {
    assert.deepEqual(linkDependencies([]), []);
  });
});

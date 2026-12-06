import type { ConfigSource } from "@hydra-ui/core";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sourceMoveOf } from "./sourceMoveOf.js";

const source = (configPath: string, children: readonly ConfigSource[] = []): ConfigSource => ({
  configPath,
  file: `${configPath}.yaml`,
  group: null,
  package: "",
  children,
});
const ROOT: ConfigSource = source("config", [
  source("detector/yolo", [source("detector/backbone/cspdarknet"), source("detector/neck/pafpn")]),
  source("source/file"),
  source("tracker/bytetrack"),
]);

describe("sourceMoveOf", () => {
  it("goes to the first config loaded with → and to the loading config with ←", () => {
    assert.equal(sourceMoveOf(ROOT, "config", "ArrowRight"), "detector/yolo");
    assert.equal(sourceMoveOf(ROOT, "detector/yolo", "ArrowRight"), "detector/backbone/cspdarknet");
    assert.equal(sourceMoveOf(ROOT, "source/file", "ArrowRight"), undefined);
    assert.equal(sourceMoveOf(ROOT, "detector/neck/pafpn", "ArrowLeft"), "detector/yolo");
    assert.equal(sourceMoveOf(ROOT, "config", "ArrowLeft"), undefined);
  });

  it("goes to the configs loaded before and after by the same config with ↑ and ↓", () => {
    assert.equal(sourceMoveOf(ROOT, "detector/yolo", "ArrowDown"), "source/file");
    assert.equal(sourceMoveOf(ROOT, "tracker/bytetrack", "ArrowUp"), "source/file");
    assert.equal(sourceMoveOf(ROOT, "tracker/bytetrack", "ArrowDown"), undefined);
    assert.equal(sourceMoveOf(ROOT, "detector/backbone/cspdarknet", "ArrowUp"), undefined);
    assert.equal(sourceMoveOf(ROOT, "config", "ArrowDown"), undefined);
  });

  it("goes to the primary config with Home", () => {
    assert.equal(sourceMoveOf(ROOT, "detector/neck/pafpn", "Home"), "config");
    assert.equal(sourceMoveOf(ROOT, "config", "Home"), undefined);
  });

  it("does nothing for other keys and for configs not in the map", () => {
    assert.equal(sourceMoveOf(ROOT, "config", "Enter"), undefined);
    assert.equal(sourceMoveOf(ROOT, "missing", "ArrowRight"), undefined);
  });
});

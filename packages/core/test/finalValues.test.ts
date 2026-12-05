import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigDocument } from "../src/document/ConfigDocument.js";
import type { ConfigField } from "../src/document/ConfigField.js";
import type { ConfigNode } from "../src/document/ConfigNode.js";
import type { ConfigSource } from "../src/document/ConfigSource.js";
import { finalValuesOf } from "../src/document/finalValuesOf.js";
import type { FinalValue } from "../src/document/FinalValue.js";
import type { FinalValues } from "../src/document/FinalValues.js";
import { interpolationTargetsOf } from "../src/document/interpolationTargetsOf.js";

function field(path: string, writer: string | null, rest: Partial<ConfigField> = {}): ConfigField {
  return {
    kind: "field",
    key: path.split(".").at(-1) ?? path,
    path,
    writer,
    type: "integer",
    value: 1,
    choices: [],
    interpolation: undefined,
    resolutionError: undefined,
    isMissing: false,
    ...rest,
  };
}

function section(path: string, children: readonly ConfigNode[]): ConfigNode {
  return { kind: "section", key: path.split(".").at(-1) ?? "", path, children };
}

function source(configPath: string, packageName: string, children: readonly ConfigSource[] = []): ConfigSource {
  return {
    configPath,
    file: configPath === "schema" ? null : `${configPath}.yaml`,
    group: configPath.includes("/") ? (configPath.split("/")[0] ?? null) : null,
    package: packageName,
    children,
  };
}

const DOCUMENT: ConfigDocument = {
  groups: [],
  root: {
    kind: "section",
    key: "",
    path: "",
    children: [
      section("detector", [
        field("detector.input_size", "experiment/fast", { value: 416 }),
        field("detector.score", "detector/yolo", { type: "float", value: 0.25 }),
        field("detector.iou", "detector/yolo", { type: "float", value: 0.25, interpolation: "${.score}" }),
        field("detector.classes", "detector/yolo", {
          type: "any",
          value: null,
          interpolation: "${dataset.classes}",
          resolutionError: "dataset is missing",
        }),
        field("detector.weights", "detector/yolo", { type: "any", value: null, isMissing: true }),
        field("detector.ckpt", "experiment/fast", { type: "string", value: "a.pt" }),
        field("detector.device", null, { type: "string", value: "cpu" }),
      ]),
      section("train", [field("train.size", "config", { value: 8 }), field("train.workers", "loader/base", { value: 2 })]),
      section("test", [field("test.size", "loader/base", { value: 4 }), field("test.workers", "loader/base", { value: 2 })]),
    ],
  },
  sources: source("config", "", [
    source("schema", "detector"),
    source("detector/yolo", "detector"),
    source("loader/base", "train"),
    source("loader/base", "test"),
    source("experiment/fast", ""),
  ]),
  files: [],
  dependencies: [],
};

describe("finalValuesOf", () => {
  const yolo: FinalValues = finalValuesOf(DOCUMENT, "detector/yolo.yaml");

  it("finds values a later config overrode, with that config's file", () => {
    const found: FinalValue | undefined = yolo.of(["input_size"]);
    assert.ok(found?.kind === "overridden");
    const [override, ...others] = found.overrides;
    assert.ok(override !== undefined);
    assert.equal(others.length, 0);
    assert.deepEqual(override.keys, ["detector", "input_size"]);
    assert.equal(override.writer, "experiment/fast");
    assert.equal(override.writerFile, "experiment/fast.yaml");
    assert.equal(override.field.value, 416);
  });

  it("leaves plain values the file wrote in effect", () => {
    assert.deepEqual(yolo.of(["score"]), { kind: "inEffect" });
  });

  it("tells resolved and unresolved interpolations and missing values", () => {
    const iou: FinalValue | undefined = yolo.of(["iou"]);
    assert.ok(iou?.kind === "resolved");
    assert.equal(iou.placements[0]?.field.value, 0.25);
    const classes: FinalValue | undefined = yolo.of(["classes"]);
    assert.ok(classes?.kind === "unresolved");
    assert.equal(classes.placements[0]?.field.resolutionError, "dataset is missing");
    assert.deepEqual(yolo.of(["weights"]), { kind: "missing" });
  });

  it("counts a missing value another config fills as overridden", () => {
    assert.equal(yolo.of(["ckpt"])?.kind, "overridden");
  });

  it("does not count values no config wrote, as from a structured config, as overridden", () => {
    assert.deepEqual(yolo.of(["device"]), { kind: "inEffect" });
  });

  it("has nothing for keys the config as composed lacks and for files it does not load", () => {
    assert.equal(yolo.of(["absent"]), undefined);
    assert.equal(yolo.of([]), undefined);
    assert.equal(finalValuesOf(DOCUMENT, "detector/detr.yaml").of(["score"]), undefined);
  });

  it("lists the places overridden where a file is loaded more than once", () => {
    const base: FinalValues = finalValuesOf(DOCUMENT, "loader/base.yaml");
    const size: FinalValue | undefined = base.of(["size"]);
    assert.ok(size?.kind === "overridden");
    assert.deepEqual(
      size.overrides.map((override) => override.keys.join(".")),
      ["train.size"],
    );
    assert.equal(size.overrides[0]?.writerFile, "config.yaml");
    assert.deepEqual(base.of(["workers"]), { kind: "inEffect" });
  });
});

describe("interpolationTargetsOf", () => {
  it("reads absolute, relative and selected keys", () => {
    assert.deepEqual(interpolationTargetsOf("${dataset.classes}", ["detector", "classes"]), ["dataset.classes"]);
    assert.deepEqual(interpolationTargetsOf("${.score}", ["detector", "iou"]), ["detector.score"]);
    assert.deepEqual(interpolationTargetsOf("${..seed}", ["detector", "head", "seed"]), ["detector.seed"]);
    assert.deepEqual(interpolationTargetsOf("out/${name}-${name}", ["out"]), ["name"]);
    assert.deepEqual(interpolationTargetsOf("${oc.select:tracker.is_enabled,false}", ["a"]), ["tracker.is_enabled"]);
    assert.deepEqual(interpolationTargetsOf("${model[width]}", ["a"]), ["model.width"]);
    assert.deepEqual(interpolationTargetsOf("${oc.select:a,b} ${x}", ["k"]), ["a", "x"]);
  });

  it("skips resolver calls, escaped ones and keys above the top", () => {
    assert.deepEqual(interpolationTargetsOf("${now:%H}", ["a"]), []);
    assert.deepEqual(interpolationTargetsOf("\\${name}", ["a"]), []);
    assert.deepEqual(interpolationTargetsOf("${....name}", ["a", "b"]), []);
  });
});

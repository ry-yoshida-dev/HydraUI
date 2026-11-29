import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { groupSectionPath } from "../src/document/groupSectionPath.js";
import { listReferencedPaths, parseInterpolation } from "../src/interpolation/parseInterpolation.js";

describe("groupSectionPath", () => {
  it("places groups at their path or package", () => {
    assert.equal(groupSectionPath("detector/backbone"), "detector.backbone");
    assert.equal(groupSectionPath("sink@output"), "output");
    assert.equal(groupSectionPath("sink@output.primary"), "output.primary");
  });
});

describe("parseInterpolation", () => {
  it("splits text, absolute and relative references", () => {
    assert.deepEqual(parseInterpolation("outputs/${run.name}/x", "run.output_dir"), [
      { kind: "text", text: "outputs/" },
      { kind: "reference", expression: "${run.name}", path: "run.name" },
      { kind: "text", text: "/x" },
    ]);
    assert.deepEqual(listReferencedPaths("${.width}", "source.resize.height"), ["source.resize.width"]);
    assert.deepEqual(listReferencedPaths("${..score}", "detector.thresholds.per_class.person"), ["detector.thresholds.score"]);
    assert.deepEqual(listReferencedPaths("${.sizes[0]}", "head.anchors.first"), ["head.anchors.sizes"]);
    assert.deepEqual(listReferencedPaths("${detector['input_size']}", "a.b"), ["detector.input_size"]);
    assert.deepEqual(listReferencedPaths("${model[backbone].depth}", "a.b"), ["model.backbone.depth"]);
  });

  it("reads resolver calls with nested references and the key of oc.select", () => {
    assert.deepEqual(parseInterpolation("${len:${..classes}}", "detector.head.num_classes"), [
      { kind: "resolver", name: "len", arguments: [{ kind: "reference", expression: "${..classes}", path: "detector.classes" }] },
    ]);
    assert.deepEqual(listReferencedPaths("${mul:${source.frame_rate},2}", "tracker.buffer"), ["source.frame_rate"]);
    assert.deepEqual(listReferencedPaths("${oc.select:tracker.is_enabled,false}", "a.b"), ["tracker.is_enabled"]);
    assert.deepEqual(listReferencedPaths("${oc.env:USER,anonymous}", "run.operator"), []);
    assert.deepEqual(parseInterpolation("${now:%Y-%m-%d}", "a"), [
      { kind: "resolver", name: "now", arguments: [{ kind: "text", text: "%Y-%m-%d" }] },
    ]);
  });

  it("keeps an unclosed interpolation as text", () => {
    assert.deepEqual(parseInterpolation("a${b", "x"), [{ kind: "text", text: "a${b" }]);
  });
});

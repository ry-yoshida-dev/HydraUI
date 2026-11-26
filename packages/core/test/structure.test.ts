import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConfigDocument } from "../src/document/ConfigDocument.js";
import type { ConfigGroup } from "../src/document/ConfigGroup.js";
import { filterSections } from "../src/document/filterSections.js";
import type { FilteredSection } from "../src/document/FilteredSection.js";
import { diffDocuments } from "../src/document/diffDocuments.js";
import { groupSectionPath } from "../src/document/groupSectionPath.js";
import { indexDocument } from "../src/document/indexDocument.js";
import { placeLooseGroups } from "../src/document/placeLooseGroups.js";
import type { ConfigField } from "../src/document/ConfigField.js";
import { listReferencedPaths, parseInterpolation } from "../src/interpolation/parseInterpolation.js";
import { parseOverride } from "../src/overrides/parseOverride.js";
import { documentOf } from "./support/documents.js";

function group(path: string, selected: string | null = "a"): ConfigGroup {
  return { path, options: ["a", "b"], selected, defaultSelected: selected };
}

describe("groupSectionPath", () => {
  it("places groups at their path or package", () => {
    assert.equal(groupSectionPath("detector/backbone"), "detector.backbone");
    assert.equal(groupSectionPath("sink@output"), "output");
    assert.equal(groupSectionPath("sink@output.primary"), "output.primary");
  });
});

describe("diffDocuments", () => {
  it("lists changed options and values, and fields only one side has", () => {
    const before: ConfigDocument = documentOf();
    const after: ConfigDocument = {
      ...documentOf({ groups: { model: "vit" }, values: { lr: 0.01 } }),
      groups: [...documentOf().groups.map((item: ConfigGroup) => ({ ...item, selected: "vit" })), group("extra", null)],
    };
    assert.deepEqual(diffDocuments(before, after), [
      { kind: "group", path: "model", before: "resnet", after: "vit" },
      { kind: "value", path: "lr", before: 0.001, after: 0.01 },
    ]);
    assert.deepEqual(diffDocuments(before, before), []);
    const empty: ConfigDocument = { ...before, root: { ...before.root, children: [] } };
    assert.deepEqual(diffDocuments(before, empty), [{ kind: "value", path: "lr", before: 0.001, after: undefined }]);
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

describe("parseOverride", () => {
  const groups: ReadonlySet<string> = new Set(["experiment", "sink@output", "tracker"]);

  it("reads operations, keys and values", () => {
    assert.deepEqual(parseOverride("+experiment=night", groups), {
      text: "+experiment=night",
      operation: "add",
      key: "experiment",
      value: "night",
      target: "group",
    });
    assert.equal(parseOverride("~tracker", groups).operation, "delete");
    assert.equal(parseOverride("~tracker", groups).value, undefined);
    assert.equal(parseOverride("sink@output=video", groups).target, "group");
    assert.equal(parseOverride("detector/backbone=swin", groups).target, "group");
    assert.deepEqual(parseOverride("++a.b='x=y'", groups), {
      text: "++a.b='x=y'",
      operation: "forceAdd",
      key: "a.b",
      value: "'x=y'",
      target: "value",
    });
  });
});

function leaf(path: string, value: ConfigField["value"], interpolation?: string): ConfigField {
  return {
    kind: "field",
    key: path.split(".").at(-1) ?? path,
    path,
    type: "any",
    value,
    choices: [],
    interpolation,
    resolutionError: undefined,
    isMissing: false,
  };
}

describe("indexDocument", () => {
  it("summarizes sections, reverses references and places groups", () => {
    const document: ConfigDocument = {
      ...documentOf(),
      groups: [
        group("detector/backbone", "swin"),
        group("detector/backbone/stem", null),
        group("sink@output", "overlay"),
        group("tracker", null),
      ],
      root: {
        kind: "section",
        key: "",
        path: "",
        children: [
          {
            kind: "section",
            key: "detector",
            path: "detector",
            children: [
              leaf("detector.size", 640),
              {
                kind: "section",
                key: "backbone",
                path: "detector.backbone",
                children: [leaf("detector.backbone._target_", "a.Swin"), leaf("detector.backbone.width", 640, "${..size}")],
              },
            ],
          },
          {
            kind: "section",
            key: "output",
            path: "output",
            children: [leaf("output._partial_", true), leaf("output.size", 640, "${detector.size}")],
          },
        ],
      },
    };
    const index = indexDocument(document);
    assert.deepEqual(index.sections.get("detector"), { path: "detector", fieldCount: 3, target: undefined, isPartial: false });
    assert.equal(index.sections.get("detector.backbone")?.target, "a.Swin");
    assert.equal(index.sections.get("output")?.isPartial, true);
    assert.equal(index.sections.get("")?.fieldCount, 5);
    assert.deepEqual(index.referencedBy.get("detector.size"), ["detector.backbone.width", "output.size"]);
    assert.deepEqual([...index.groupsBySection.keys()], ["detector.backbone", "output"]);
    assert.equal(index.fields.size, 5);
    const loose = placeLooseGroups(document.groups, index);
    assert.deepEqual(
      [...loose].map(([path, groups]: [string, readonly ConfigGroup[]]) => [path, groups.map((item: ConfigGroup) => item.path)]),
      [
        ["detector.backbone", ["detector/backbone/stem"]],
        ["", ["tracker"]],
      ],
    );
  });
});

describe("filterSections", () => {
  const root: ConfigDocument["root"] = {
    kind: "section",
    key: "",
    path: "",
    children: [
      leaf("seed", 1),
      {
        kind: "section",
        key: "a",
        path: "a",
        children: [leaf("a.x", 1), { kind: "section", key: "b", path: "a.b", children: [leaf("a.b.y", 2)] }],
      },
      { kind: "section", key: "c", path: "c", children: [leaf("c.z", 3)] },
    ],
  };
  const paths = (section: FilteredSection | undefined): unknown =>
    section === undefined
      ? undefined
      : [section.section.path, section.fields.map((field: ConfigField) => field.path), section.sections.map(paths)];

  it("keeps matching fields and the sections holding them", () => {
    assert.deepEqual(paths(filterSections(root, (field: ConfigField) => field.path.includes("y"))), [
      "",
      [],
      [["a", [], [["a.b", ["a.b.y"], []]]]],
    ]);
    assert.deepEqual(paths(filterSections(root, () => false)), ["", [], []]);
  });

  it("keeps the sections asked for even without kept fields", () => {
    assert.deepEqual(
      paths(
        filterSections(
          root,
          () => false,
          (section: ConfigDocument["root"]) => section.path === "a.b",
        ),
      ),
      ["", [], [["a", [], [["a.b", [], []]]]]],
    );
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FileDraft } from "../src/content/FileDraft.js";
import type { FileEntry } from "../src/content/FileEntry.js";
import type { ConfigFile } from "../src/document/ConfigFile.js";
import { folderOptionsOf, referenceFolderPathOf, referenceFoldersOf } from "../src/references/referenceFoldersOf.js";
import { referencesOf } from "../src/references/referencesOf.js";

const ENTRIES: readonly FileEntry[] = [
  {
    kind: "value",
    key: "defaults",
    type: "other",
    value: [
      "runtime_schema",
      { source: "file" },
      { "sink@output": "overlay" },
      { "override /detector/neck": "bifpn" },
      { tracker: null },
      "_self_",
    ],
    comment: null,
  },
  { kind: "value", key: "seed", type: "integer", value: 7, comment: null },
];

const FILES: readonly ConfigFile[] = [
  "config.yaml",
  "source/camera.yaml",
  "source/file.yaml",
  "sink/overlay.yaml",
  "sink/video.yaml",
  "detector/yolo.yaml",
  "detector/backbone/resnet.yaml",
  "detector/backbone/swin.yaml",
  "detector/backbone/stem/conv.yaml",
  "notes/readme.txt",
].map((path: string) => ({ path, isInUse: true }));

describe("referencesOf", () => {
  it("reads group entries and leaves out the rest", () => {
    assert.deepEqual(referencesOf(ENTRIES), [
      { key: "source", group: "source", option: "file", name: "source" },
      { key: "sink@output", group: "sink", option: "overlay", name: "output" },
    ]);
  });

  it("finds none without a defaults list", () => {
    assert.deepEqual(referencesOf([{ kind: "value", key: "seed", type: "integer", value: 7, comment: null }]), []);
  });
});

describe("referenceFoldersOf", () => {
  it("lists the folders right below the file's folder", () => {
    const folders = referenceFoldersOf(FILES, "config.yaml", new Set(["source"]));
    assert.deepEqual(
      folders.map((folder) => [folder.name, folder.options, folder.isTaken]),
      [
        ["detector", ["yolo"], false],
        ["sink", ["overlay", "video"], false],
        ["source", ["camera", "file"], true],
      ],
    );
  });

  it("lists folders relative to a nested file", () => {
    assert.deepEqual(
      referenceFoldersOf(FILES, "detector/yolo.yaml", new Set()).map((folder) => folder.path),
      ["detector/backbone"],
    );
  });

  it("finds the folder and files of a reference", () => {
    const relative = { key: "backbone", group: "backbone", option: "resnet", name: "backbone" };
    assert.equal(referenceFolderPathOf("detector/yolo.yaml", relative), "detector/backbone");
    assert.equal(referenceFolderPathOf("detector/yolo.yaml", { ...relative, group: "/sink" }), "sink");
    assert.deepEqual(folderOptionsOf(FILES, "detector/backbone"), ["resnet", "swin"]);
  });
});

describe("FileDraft references", () => {
  it("chooses another option", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withReferenceOption("sink@output", "video");
    assert.deepEqual(draft.edits, [{ op: "choose", group: "sink@output", option: "video" }]);
    assert.deepEqual(draft.withReferenceOption("sink@output", "overlay").edits, []);
  });

  it("includes a reference before _self_", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withReference("detector", "yolo");
    assert.deepEqual(draft.edits, [{ op: "include", group: "detector", option: "yolo" }]);
    const defaults: FileEntry | undefined = draft.entries[0];
    assert.ok(defaults?.kind === "value" && Array.isArray(defaults.value));
    assert.deepEqual(defaults.value.slice(-2), [{ detector: "yolo" }, "_self_"]);
  });

  it("starts a defaults list ending with _self_", () => {
    const draft: FileDraft = new FileDraft(ENTRIES.slice(1)).withReference("source", "camera");
    assert.deepEqual(draft.entries[0], {
      kind: "value",
      key: "defaults",
      type: "other",
      value: [{ source: "camera" }, "_self_"],
      comment: null,
    });
    assert.deepEqual(draft.edits, [{ op: "include", group: "source", option: "camera" }]);
  });

  it("refuses a name already in the file", () => {
    assert.throws(() => new FileDraft(ENTRIES).withReference("source", "camera"), RangeError);
    assert.throws(() => new FileDraft(ENTRIES).withReference("seed", "camera"), RangeError);
    assert.throws(() => new FileDraft(ENTRIES).withReference("output", "video"), RangeError);
  });

  it("excludes references", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withoutReferences(new Set(["source"]));
    assert.deepEqual(draft.edits, [{ op: "exclude", group: "source" }]);
    assert.deepEqual(
      referencesOf(draft.entries).map((reference) => reference.key),
      ["sink@output"],
    );
  });
});

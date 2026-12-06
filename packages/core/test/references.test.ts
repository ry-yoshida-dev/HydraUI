import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DraftRefusal } from "../src/drafts/DraftRefusal.js";
import { FileDraft } from "../src/drafts/FileDraft.js";
import type { FileEntry } from "../src/content/FileEntry.js";
import { FileDefaultsList } from "../src/references/FileDefaultsList.js";
import { referencesOf, withDefaultsEntry, withDefaultsItems } from "../src/references/fileDefaults.js";
import type { ConfigFile } from "../src/document/ConfigFile.js";
import type { ConfigReference } from "../src/references/ConfigReference.js";
import { referenceEdits } from "../src/references/referenceEdits.js";
import { checkReferenceKey, referenceIdentityOf } from "../src/references/referenceIdentityOf.js";
import type { ReferenceFolder } from "../src/references/ReferenceFolder.js";
import { optionFileNameOf, optionFileOf, optionFilePathOf } from "../src/references/optionFiles.js";
import { readDefaultsEntry } from "../src/references/readDefaultsEntry.js";
import { referenceTargetOf } from "../src/references/referenceTargetOf.js";
import { optionsByFolderOf, referenceFolderPathOf, referenceFoldersOf } from "../src/references/referenceFoldersOf.js";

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
      { "optional logger": "console" },
      { "scene@_global_": "street" },
      { "server/db": ["mysql", "sqlite"] },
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
  "tracker/sort.yaml",
  "my group/a.yaml",
  "detector/yolo.yaml",
  "detector/backbone/resnet.yaml",
  "detector/backbone/swin.yaml",
  "detector/backbone/stem/conv.yaml",
  "notes/readme.txt",
].map((path: string) => ({ path, isInUse: true }));

function reference(identity: string, group: string, name: string, path: readonly string[], base: "file" | "top" = "file") {
  return { key: identity, identity, group, name, target: { base, path } } as const;
}

describe("referencesOf", () => {
  it("reads group entries with an option and leaves out the rest", () => {
    assert.deepEqual(referencesOf(ENTRIES), [
      { ...reference("source", "source", "source", ["source"]), isChoosable: true, option: "file" },
      { ...reference("sink@output", "sink", "output", ["output"]), isChoosable: true, option: "overlay" },
      { ...reference("logger", "logger", "logger", ["logger"]), key: "optional logger", isChoosable: true, option: "console" },
      { ...reference("scene@_global_", "scene", "scene", [], "top"), isChoosable: true, option: "street" },
      { ...reference("server/db", "server/db", "server/db", ["server", "db"]), isChoosable: false, options: ["mysql", "sqlite"] },
    ]);
  });

  it("finds none without a defaults list or with one that is not a list", () => {
    assert.deepEqual(referencesOf(ENTRIES.slice(1)), []);
    assert.deepEqual(referencesOf([{ kind: "value", key: "defaults", type: "null", value: null, comment: null }]), []);
  });
});

describe("FileDefaultsList", () => {
  it("tells a missing, empty, listed and other defaults key apart", () => {
    const listed: FileDefaultsList = FileDefaultsList.of(ENTRIES);
    assert.equal(listed.state, "list");
    assert.equal(listed.entry, ENTRIES[0]);
    assert.equal(listed.references.length, 5);
    assert.ok(["sink@output", "output", "/detector/neck", "detector/neck"].every((name: string) => listed.takenNames.has(name)));

    const absent: FileDefaultsList = FileDefaultsList.of(ENTRIES.slice(1));
    assert.equal(absent.state, "absent");
    assert.equal(absent.entry, undefined);
    assert.deepEqual(absent.items, []);

    const empty: FileDefaultsList = FileDefaultsList.of([{ kind: "value", key: "defaults", type: "null", value: null, comment: null }]);
    assert.equal(empty.state, "empty");
    assert.deepEqual(empty.items, []);

    const other: FileDefaultsList = FileDefaultsList.of([{ kind: "mapping", key: "defaults", comment: null, entries: [] }]);
    assert.equal(other.state, "other");
    assert.deepEqual(other.references, []);
    assert.deepEqual(other.items, []);
  });

  it("reads the comment lines above entries", () => {
    const comments: ReadonlyMap<string, readonly string[]> = new Map([["source", ["# Where frames come from"]]]);
    const [defaults] = ENTRIES;
    assert.ok(defaults !== undefined);
    const list: FileDefaultsList = FileDefaultsList.of([
      { ...defaults, layout: { leadingComments: [], commentSpacing: undefined, itemLeadingComments: comments } },
    ]);
    assert.equal(list.itemComments, comments);
    assert.equal(FileDefaultsList.of(ENTRIES).itemComments.size, 0);
  });
});

describe("fileDefaults", () => {
  it("writes items into the defaults key in its place, or into a new one at the top", () => {
    const seed: FileEntry = { kind: "value", key: "seed", type: "integer", value: 7, comment: null };
    const empty: FileEntry = { kind: "value", key: "defaults", type: "null", value: null, comment: "filled later" };
    assert.deepEqual(withDefaultsItems([seed, empty], ["_self_"]), [
      seed,
      { kind: "value", key: "defaults", type: "other", value: ["_self_"], comment: "filled later" },
    ]);
    assert.deepEqual(withDefaultsItems([seed], ["_self_"]), [
      { kind: "value", key: "defaults", type: "other", value: ["_self_"], comment: null },
      seed,
    ]);
    assert.deepEqual(withDefaultsEntry([seed, empty], undefined), [seed]);
    assert.deepEqual(withDefaultsEntry([seed, empty], { ...empty, comment: null }), [seed, { ...empty, comment: null }]);
  });
});

describe("referenceFoldersOf", () => {
  const options: ReadonlyMap<string, readonly string[]> = optionsByFolderOf(FILES);

  it("lists the folders right below the file's folder, those the file refers to already included", () => {
    const folders: readonly ReferenceFolder[] = referenceFoldersOf(options, "config.yaml");
    assert.deepEqual(
      folders.map((folder: ReferenceFolder) => [folder.name, folder.options]),
      [
        ["detector", ["yolo"]],
        ["sink", ["overlay", "video"]],
        ["source", ["camera", "file"]],
        ["tracker", ["sort"]],
      ],
    );
  });

  it("lists folders relative to a nested file", () => {
    assert.deepEqual(
      referenceFoldersOf(options, "detector/yolo.yaml").map((folder: ReferenceFolder) => folder.path),
      ["detector/backbone"],
    );
  });

  it("finds the folder and files of a reference", () => {
    const relative: ConfigReference = {
      key: "backbone",
      identity: "backbone",
      group: "backbone",
      name: "backbone",
      target: { base: "file", path: ["backbone"] },
      isChoosable: true,
      option: "resnet",
    };
    assert.equal(referenceFolderPathOf("detector/yolo.yaml", relative), "detector/backbone");
    assert.equal(referenceFolderPathOf("detector/yolo.yaml", { ...relative, group: "/sink" }), "sink");
    assert.deepEqual(options.get("detector/backbone"), ["resnet", "swin"]);
  });
});

describe("FileDraft references", () => {
  it("chooses another option, naming the reference by its identity", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withReferenceOption("sink@output", "video");
    assert.deepEqual(draft.edits, [{ op: "choose", group: "sink@output", option: "video" }]);
    assert.deepEqual(new FileDraft(ENTRIES).withReferenceOption("optional logger", "file").edits, [
      { op: "choose", group: "logger", option: "file" },
    ]);
    assert.throws(() => draft.withReferenceOption("server/db", "mysql"), { reason: "not-choosable" });
    assert.deepEqual(draft.unsavableChanges, []);
    assert.deepEqual(draft.withReferenceOption("sink@output", "overlay").edits, []);
    assert.throws(() => draft.withReferenceOption("tracker", "sort"), { reason: "missing-reference" });
    assert.throws(() => draft.withReferenceOption("source", ""), { reason: "missing-option" });
  });

  it("includes a reference before _self_", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withReference("detector", "yolo");
    assert.deepEqual(draft.edits, [{ op: "include", group: "detector", option: "yolo" }]);
    assert.deepEqual(draft.unsavableChanges, []);
    const defaults: FileEntry | undefined = draft.entries[0];
    assert.ok(defaults?.kind === "value" && Array.isArray(defaults.value));
    assert.deepEqual(defaults.value.slice(-2), [{ detector: "yolo" }, "_self_"]);
  });

  it("starts a defaults list ending with _self_, and drops it again when its last reference goes", () => {
    const saved: readonly FileEntry[] = ENTRIES.slice(1);
    const draft: FileDraft = new FileDraft(saved).withReference("source", "camera");
    assert.deepEqual(draft.entries[0], {
      kind: "value",
      key: "defaults",
      type: "other",
      value: [{ source: "camera" }, "_self_"],
      comment: null,
    });
    assert.deepEqual(draft.edits, [{ op: "include", group: "source", option: "camera" }]);
    assert.deepEqual(draft.unsavableChanges, []);
    assert.deepEqual(draft.withoutReferences(new Set(["source"])).entries, saved);
  });

  it("tells a reference already in the file from a key taken otherwise", () => {
    const draft: FileDraft = new FileDraft([
      { kind: "value", key: "defaults", type: "other", value: [{ db: "y" }, "_self_"], comment: null },
      { kind: "value", key: "seed", type: "integer", value: 7, comment: null },
    ]);
    assert.throws(() => draft.withReference("db", "x"), {
      name: "DraftRefusal",
      reason: "duplicate-reference",
      message: "db is already in the file",
    });
    assert.throws(() => draft.withReference("db", "x", { kind: "key", key: "db" }), { reason: "duplicate-reference" });
    assert.throws(() => draft.withReference("cache", "x", { kind: "key", key: "seed" }), { reason: "invalid-key" });
    assert.throws(() => draft.withReference("cache", "x", { kind: "key", key: "a.b" }), { reason: "invalid-key" });
    assert.throws(() => draft.withReference("db", "x", { kind: "here" }).withReference("db", "z", { kind: "here" }), {
      reason: "duplicate-reference",
    });
  });

  it("refuses names the file takes, whatever the entry's option or keyword", () => {
    for (const group of ["source", "seed", "output", "tracker", "/detector/neck", "detector/neck", "logger", "scene", "server/db"]) {
      assert.throws(() => new FileDraft(ENTRIES).withReference(group, "x"), DraftRefusal, group);
    }
    // `sink` and `sink@output` are two references.
    assert.deepEqual(new FileDraft(ENTRIES).withReference("sink", "video").edits, [{ op: "include", group: "sink", option: "video" }]);
  });

  it("writes the key a config goes under after @ when it is not the group's name", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withReference("source", "camera", { kind: "key", key: "backup" });
    assert.deepEqual(draft.edits, [{ op: "include", group: "source@backup", option: "camera" }]);
    assert.deepEqual(draft.unsavableChanges, []);
    assert.equal(draft.references.find((reference: ConfigReference) => reference.identity === "source@backup")?.name, "backup");
    assert.deepEqual(new FileDraft(ENTRIES).withReference("detector", "yolo", { kind: "key", key: "detector" }).edits, [
      { op: "include", group: "detector", option: "yolo" },
    ]);
  });

  it("writes _here_ and _global_ for a config merged without a key", () => {
    assert.deepEqual(new FileDraft(ENTRIES).withReference("source", "camera", { kind: "here" }).edits, [
      { op: "include", group: "source@_here_", option: "camera" },
    ]);
    assert.deepEqual(new FileDraft(ENTRIES).withReference("sink", "video", { kind: "global" }).edits, [
      { op: "include", group: "sink@_global_", option: "video" },
    ]);
    // `scene@_global_` is in the file already.
    assert.throws(() => new FileDraft(ENTRIES).withReference("scene", "x", { kind: "global" }), DraftRefusal);
  });

  it("refuses keys a reference cannot place its config under", () => {
    const taken: ReadonlySet<string> = new FileDraft(ENTRIES).takenNames;
    assert.equal(checkReferenceKey("", taken), "empty");
    for (const key of ["a.b", "a b", "a@b", "a[0]"]) {
      assert.equal(checkReferenceKey(key, taken), "invalid", key);
    }
    assert.equal(checkReferenceKey("_here_", taken), "reserved");
    assert.equal(checkReferenceKey("_global_", taken), "reserved");
    assert.equal(checkReferenceKey("seed", taken), "duplicate");
    assert.equal(checkReferenceKey("output", taken), "duplicate");
    assert.equal(checkReferenceKey("backup", taken), undefined);
    assert.throws(() => new FileDraft(ENTRIES).withReference("detector", "yolo", { kind: "key", key: "seed" }), DraftRefusal);
    assert.throws(() => new FileDraft(ENTRIES).withReference("detector", "yolo", { kind: "key", key: "_here_" }), DraftRefusal);
  });

  it("names a new reference by its group and the key or placement it is given", () => {
    assert.equal(referenceIdentityOf("db", { kind: "key", key: "db" }), "db");
    assert.equal(referenceIdentityOf("db", { kind: "key", key: "source" }), "db@source");
    assert.equal(referenceIdentityOf("db", { kind: "here" }), "db@_here_");
    assert.equal(referenceIdentityOf("db", { kind: "global" }), "db@_global_");
  });

  it("starts a list in an empty defaults key and empties it again", () => {
    const saved: readonly FileEntry[] = [{ kind: "value", key: "defaults", type: "null", value: null, comment: null }];
    const draft: FileDraft = new FileDraft(saved).withReference("source", "file");
    assert.deepEqual(draft.entries, [
      { kind: "value", key: "defaults", type: "other", value: [{ source: "file" }, "_self_"], comment: null },
    ]);
    assert.deepEqual(draft.edits, [{ op: "include", group: "source", option: "file" }]);
    assert.deepEqual(draft.unsavableChanges, []);
    assert.deepEqual(draft.withoutReferences(new Set(["source"])).entries, saved);
  });

  it("refuses groups that cannot be written and empty options", () => {
    for (const group of ["my group", "a@b", "", "a/", "//a"]) {
      assert.throws(() => new FileDraft(ENTRIES).withReference(group, "x"), DraftRefusal, group);
    }
    assert.throws(() => new FileDraft(ENTRIES).withReference("detector", ""), DraftRefusal);
    assert.deepEqual(
      referenceFoldersOf(optionsByFolderOf(FILES), "config.yaml").map((folder: ReferenceFolder) => folder.name),
      ["detector", "sink", "source", "tracker"],
    );
  });

  it("refuses to change references of a defaults key that is not a list", () => {
    const draft: FileDraft = new FileDraft([{ kind: "value", key: "defaults", type: "string", value: "base", comment: null }]);
    assert.throws(() => draft.withReference("source", "file"), { reason: "defaults-not-a-list" });
    assert.throws(() => draft.withoutReferences(new Set(["source"])), { reason: "defaults-not-a-list" });
    assert.throws(() => draft.withReferenceOption("source", "file"), { reason: "defaults-not-a-list" });
  });

  it("excludes references and keeps other entries of the same key", () => {
    const draft: FileDraft = new FileDraft(ENTRIES).withoutReferences(new Set(["source", "tracker"]));
    assert.deepEqual(draft.edits, [{ op: "exclude", group: "source" }]);
    assert.deepEqual(
      draft.references.map((reference: ConfigReference) => reference.key),
      ["sink@output", "optional logger", "scene@_global_", "server/db"],
    );
  });

  it("never edits the defaults key as a key", () => {
    const draft: FileDraft = new FileDraft(ENTRIES);
    assert.throws(() => draft.without([["defaults"]]), DraftRefusal);
    assert.throws(() => draft.withValue(["defaults"], "list", []), DraftRefusal);
    assert.throws(
      () => new FileDraft(ENTRIES.slice(1)).withAdded([], { kind: "value", key: "defaults", type: "list", value: [], comment: null }),
      DraftRefusal,
    );
  });

  it("includes excluded references back as written, where they were and with their comments", () => {
    const saved: readonly FileEntry[] = [
      {
        kind: "value",
        key: "defaults",
        type: "other",
        value: [{ source: "file" }, { "optional sink@output": "overlay" }, "_self_", { db: "mysql" }],
        comment: null,
        layout: { leadingComments: [], commentSpacing: undefined, itemLeadingComments: new Map([["sink@output", ["# Where frames go"]]]) },
      },
    ];
    const excluded: readonly FileEntry[] = new FileDraft(saved).withoutReferences(
      new Set(["source", "optional sink@output", "db"]),
    ).entries;
    const undone: FileDraft = new FileDraft(excluded, saved);
    assert.deepEqual(undone.edits, [
      { op: "include", group: "source", option: "file" },
      { op: "include", group: "sink@output", option: "overlay", key: "optional sink@output", leadingComments: ["# Where frames go"] },
      { op: "include", group: "db", option: "mysql", after: "_self_" },
    ]);
    assert.deepEqual(undone.unsavableChanges, []);
  });

  it("reports a reference selecting several options added back", () => {
    const saved: readonly FileEntry[] = [
      { kind: "value", key: "defaults", type: "other", value: [{ "server/db": ["mysql", "sqlite"] }, "_self_"], comment: null },
    ];
    const undone: FileDraft = new FileDraft(new FileDraft(saved).withoutReferences(new Set(["server/db"])).entries, saved);
    assert.deepEqual(undone.edits, []);
    assert.deepEqual(undone.unsavableChanges, [{ key: ["defaults"], reason: "references" }]);
  });
});

describe("referenceEdits", () => {
  it("excludes, chooses and includes in one go, by group", () => {
    const saved = [{ source: "file" }, { "sink@output": "overlay" }, { "optional logger": "console" }, "_self_"];
    const edited = [{ "sink@output": "video" }, { "optional logger": "console" }, { tracker: "sort" }, { detector: "yolo" }, "_self_"];
    assert.deepEqual(referenceEdits(saved, edited), [
      { op: "exclude", group: "source" },
      { op: "choose", group: "sink@output", option: "video" },
      { op: "include", group: "tracker", option: "sort" },
      { op: "include", group: "detector", option: "yolo" },
    ]);
    const draft: FileDraft = new FileDraft(
      [{ kind: "value", key: "defaults", type: "other", value: saved, comment: null }],
      [{ kind: "value", key: "defaults", type: "other", value: edited, comment: null }],
    );
    assert.deepEqual(draft.unsavableChanges, []);
  });
});

describe("referenceTargetOf", () => {
  it("places a config the way Hydra reads the group and package", () => {
    assert.deepEqual(referenceTargetOf("db", undefined, undefined), { base: "file", path: ["db"] });
    assert.deepEqual(referenceTargetOf("/server/db", undefined, undefined), { base: "file", path: ["server", "db"] });
    assert.deepEqual(referenceTargetOf("db", "pkg.x", undefined), { base: "file", path: ["pkg", "x"] });
    assert.deepEqual(referenceTargetOf("db", "_here_", undefined), { base: "file", path: [] });
    assert.deepEqual(referenceTargetOf("db", "_global_", undefined), { base: "top", path: [] });
    assert.deepEqual(referenceTargetOf("db", "_global_.x", undefined), { base: "top", path: ["x"] });
    assert.deepEqual(referenceTargetOf("db", "_global_.x.y", undefined), { base: "top", path: ["x", "y"] });
    assert.deepEqual(referenceTargetOf("db", "backup._name_", "mysql"), { base: "file", path: ["backup", "mysql"] });
    assert.deepEqual(referenceTargetOf("db", "backup._name_", undefined), { base: "file", path: ["backup", "_name_"] });
  });
});

describe("readDefaultsEntry", () => {
  it("reads the keywords, group, package and option of an entry", () => {
    assert.deepEqual(readDefaultsEntry({ "optional /detector/neck@neck": "bifpn" }), {
      key: "optional /detector/neck@neck",
      identity: "/detector/neck@neck",
      keyword: "optional",
      group: "/detector/neck",
      package: "neck",
      option: "bifpn",
    });
  });

  it("reads no entry from keys that are no group with an optional package, or items of other shapes", () => {
    for (const key of ["db@", "my db", "db@a@b", "a//b", ""]) {
      assert.equal(readDefaultsEntry({ [key]: "x" }), undefined, key);
    }
    assert.equal(readDefaultsEntry("_self_"), undefined);
    assert.equal(readDefaultsEntry({ a: "x", b: "y" }), undefined);
  });
});

describe("optionFiles", () => {
  it("turns options into file names and paths, and back", () => {
    assert.equal(optionFileNameOf("vit"), "vit.yaml");
    assert.equal(optionFilePathOf("model", "vit"), "model/vit.yaml");
    assert.equal(optionFilePathOf("", "config"), "config.yaml");
    assert.deepEqual(optionFileOf("model/backbone/swin.yaml"), { folder: "model/backbone", option: "swin" });
    assert.deepEqual(optionFileOf("config.yaml"), { folder: "", option: "config" });
    assert.equal(optionFileOf("notes/readme.txt"), undefined);
  });
});

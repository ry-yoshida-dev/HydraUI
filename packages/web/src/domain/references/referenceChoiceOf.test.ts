import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ReferenceFolder } from "@hydra-ui/core";

import { referenceChoiceOf } from "./referenceChoiceOf.js";
import type { ReferenceInput } from "./ReferenceInput.js";

const FOLDERS: readonly ReferenceFolder[] = [
  { name: "sink", path: "sink", options: ["db", "file"] },
  { name: "source", path: "source", options: ["camera"] },
];
const NOTHING: ReferenceInput = { chosenFolder: undefined, chosenOption: undefined, typedKey: undefined, destinationKind: "key" };

describe("referenceChoiceOf", () => {
  it("takes the first folder and file, under the folder's name, until others are chosen", () => {
    const choice = referenceChoiceOf(FOLDERS, NOTHING, new Set());
    assert.equal(choice.folder?.name, "sink");
    assert.equal(choice.option, "db");
    assert.deepEqual(choice.destination, { kind: "key", key: "sink" });
    assert.equal(choice.canAdd, true);
  });

  it("drops a file chosen in another folder, and takes the key typed", () => {
    const choice = referenceChoiceOf(FOLDERS, { ...NOTHING, chosenFolder: "source", chosenOption: "file", typedKey: "input" }, new Set());
    assert.equal(choice.option, "camera");
    assert.equal(choice.key, "input");
  });

  it("refuses a key the file already uses, only when writing under a key", () => {
    const taken: ReadonlySet<string> = new Set(["sink"]);
    assert.equal(referenceChoiceOf(FOLDERS, NOTHING, taken).keyProblem, "duplicate");
    assert.equal(referenceChoiceOf(FOLDERS, NOTHING, taken).canAdd, false);
    assert.equal(referenceChoiceOf(FOLDERS, { ...NOTHING, destinationKind: "here" }, taken).canAdd, true);
  });

  it("has nothing to add without folders", () => {
    const choice = referenceChoiceOf([], NOTHING, new Set());
    assert.equal(choice.folder, undefined);
    assert.equal(choice.canAdd, false);
  });
});

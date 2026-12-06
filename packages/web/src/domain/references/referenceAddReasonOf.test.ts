import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ReferenceFolder } from "@hydra-ui/core";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { referenceAddReasonOf } from "./referenceAddReasonOf.js";
import { referenceChoiceOf } from "./referenceChoiceOf.js";
import type { ReferenceInput } from "./ReferenceInput.js";

const labels = englishExplorerLabels;
const NOTHING: ReferenceInput = { chosenFolder: undefined, chosenOption: undefined, typedKey: undefined, destinationKind: "key" };
const SINK: ReferenceFolder = { name: "sink", path: "sink", options: ["db"] };

describe("referenceAddReasonOf", () => {
  it("gives none for a reference that can be added", () => {
    assert.equal(referenceAddReasonOf(referenceChoiceOf([SINK], NOTHING, new Set()), labels), undefined);
  });

  it("tells there is no folder, or no file in it", () => {
    assert.equal(referenceAddReasonOf(referenceChoiceOf([], NOTHING, new Set()), labels), labels.noReferenceFolders);
    assert.equal(referenceAddReasonOf(referenceChoiceOf([{ ...SINK, options: [] }], NOTHING, new Set()), labels), labels.noReferenceFile);
  });

  it("tells why the key cannot be used", () => {
    const choice = referenceChoiceOf([SINK], NOTHING, new Set(["sink"]));
    assert.notEqual(choice.keyProblem, undefined);
    assert.equal(
      referenceAddReasonOf(choice, labels),
      choice.keyProblem === undefined ? undefined : labels.referenceKeyProblems[choice.keyProblem],
    );
  });
});

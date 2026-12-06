import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
import { noTypeReasonOf } from "./noTypeReasonOf.js";
import { typeChoiceItemOf } from "./typeChoiceItemOf.js";

const labels = englishExplorerLabels;

describe("typeChoiceItemOf", () => {
  it("marks the current type", () => {
    assert.deepEqual(typeChoiceItemOf({ kind: "current", type: "string" }, labels), {
      value: "string",
      text: labels.entryTypeNames.string,
      detail: labels.currentType,
      isCurrent: true,
    });
  });

  it("previews the value a type would give", () => {
    assert.deepEqual(typeChoiceItemOf({ kind: "available", type: "integer", value: 8 }, labels), {
      value: "integer",
      text: labels.entryTypeNames.integer,
      detail: "8",
    });
  });

  it("disables a type the value cannot become, saying why", () => {
    assert.deepEqual(typeChoiceItemOf({ kind: "unavailable", type: "boolean" }, labels), {
      value: "boolean",
      text: labels.entryTypeNames.boolean,
      detail: labels.cannotConvert.boolean,
      isDisabled: true,
    });
  });
});

describe("noTypeReasonOf", () => {
  it("tells why each kind of value has no type", () => {
    assert.equal(noTypeReasonOf({ kind: "interpolation" }, labels), labels.interpolationHasNoType);
    assert.equal(noTypeReasonOf({ kind: "missing" }, labels), labels.missingHasNoType);
    assert.equal(noTypeReasonOf({ kind: "other" }, labels), labels.notEditable);
  });
});

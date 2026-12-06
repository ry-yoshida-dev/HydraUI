import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { levelAncestorsOf } from "./levelAncestorsOf.js";

describe("levelAncestorsOf", () => {
  it("lists the top of the file and the keys above the level shown", () => {
    assert.deepEqual(levelAncestorsOf("app.yaml", ["model", "encoder", "layers"]), [
      { value: "0", text: "app.yaml", level: [] },
      { value: "1", text: "model", level: ["model"] },
      { value: "2", text: "encoder", level: ["model", "encoder"] },
    ]);
  });

  it("keeps keys holding newlines whole", () => {
    assert.deepEqual(levelAncestorsOf("app.yaml", ["a\nb", "c"])[1]?.level, ["a\nb"]);
  });

  it("offers only the top below a key of the top", () => {
    assert.deepEqual(levelAncestorsOf("app.yaml", ["model"]), [{ value: "0", text: "app.yaml", level: [] }]);
  });
});

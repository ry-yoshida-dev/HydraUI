import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkPaneWidths } from "./checkPaneWidths.js";

describe("checkPaneWidths", () => {
  it("accepts a narrowest width between zero and the width asked for", () => {
    assert.doesNotThrow(() => checkPaneWidths(440, 260));
    assert.doesNotThrow(() => checkPaneWidths(440, 440));
    assert.doesNotThrow(() => checkPaneWidths(0, 0));
  });

  it("rejects a negative narrowest width or one wider than asked", () => {
    assert.throws(() => checkPaneWidths(440, -1), RangeError);
    assert.throws(() => checkPaneWidths(260, 440), RangeError);
    assert.throws(() => checkPaneWidths(440, Number.NaN), RangeError);
  });
});

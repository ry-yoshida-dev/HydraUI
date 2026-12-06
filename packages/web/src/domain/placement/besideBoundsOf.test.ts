import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { besideBoundsOf } from "./besideBoundsOf.js";

describe("besideBoundsOf", () => {
  it("opens on the side with more room, as wide as asked", () => {
    assert.deepEqual(besideBoundsOf({ left: 0, top: 10, width: 380, height: 500 }, 1200, 440, 260), {
      left: 380,
      top: 10,
      width: 440,
      height: 500,
    });
    assert.deepEqual(besideBoundsOf({ left: 820, top: 0, width: 380, height: 500 }, 1200, 440, 260), {
      left: 380,
      top: 0,
      width: 440,
      height: 500,
    });
  });

  it("narrows to the room there is", () => {
    assert.equal(besideBoundsOf({ left: 0, top: 0, width: 380, height: 500 }, 680, 440, 260).width, 300);
  });

  it("covers the element where even the narrowest pane does not fit", () => {
    assert.deepEqual(besideBoundsOf({ left: 0, top: 0, width: 380, height: 500 }, 500, 440, 260), {
      left: 0,
      top: 0,
      width: 380,
      height: 500,
    });
  });

  it("rejects a narrowest width wider than asked", () => {
    assert.throws(() => besideBoundsOf({ left: 0, top: 0, width: 380, height: 500 }, 1200, 200, 260), RangeError);
  });
});

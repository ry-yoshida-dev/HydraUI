import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ListenerSet } from "../src/event/ListenerSet.js";

describe("ListenerSet", () => {
  it("notifies listeners in the order added, until removed", () => {
    const listeners: ListenerSet<number> = new ListenerSet();
    const heard: string[] = [];
    const removeFirst = listeners.add((payload: number) => heard.push(`first ${payload}`));
    listeners.add((payload: number) => heard.push(`second ${payload}`));
    listeners.notify(1);
    removeFirst();
    removeFirst();
    listeners.notify(2);
    assert.deepEqual(heard, ["first 1", "second 1", "second 2"]);
  });

  it("reports what a listener throws and still notifies the others", () => {
    const reported: unknown[] = [];
    const listeners: ListenerSet<string> = new ListenerSet((error: unknown) => reported.push(error));
    const heard: string[] = [];
    listeners.add(() => {
      throw new RangeError("broken");
    });
    listeners.add((payload: string) => heard.push(payload));
    listeners.notify("a");
    assert.deepEqual(heard, ["a"]);
    assert.equal(reported.length, 1);
    assert.ok(reported[0] instanceof RangeError);
  });

  it("notifies the listeners present when notifying starts", () => {
    const listeners: ListenerSet<void> = new ListenerSet();
    let lateCalls: number = 0;
    listeners.add(() => {
      listeners.add(() => {
        lateCalls += 1;
      });
    });
    listeners.notify();
    assert.equal(lateCalls, 0);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { JsonReader } from "../src/protocol/JsonReader.js";
import { ProtocolError } from "../src/protocol/ProtocolError.js";

describe("JsonReader", () => {
  it("reads members of each type, optional and nullable ones included", () => {
    const reader: JsonReader = new JsonReader(
      { text: "a", count: 3, flag: true, names: ["x", "y"], items: [1, "b"], nothing: null, nested: { list: [1.5, null] } },
      "message",
    );
    assert.equal(reader.string("text"), "a");
    assert.equal(reader.optionalString("absent"), undefined);
    assert.equal(reader.nullableString("nothing"), null);
    assert.equal(reader.integer("count"), 3);
    assert.equal(reader.nullableInteger("nothing"), null);
    assert.equal(reader.boolean("flag"), true);
    assert.equal(reader.optionalBoolean("absent"), undefined);
    assert.deepEqual(reader.strings("names"), ["x", "y"]);
    assert.deepEqual(reader.array("items"), [1, "b"]);
    assert.deepEqual(reader.json("nested"), { list: [1.5, null] });
    assert.deepEqual(reader.keys(), ["text", "count", "flag", "names", "items", "nothing", "nested"]);
  });

  it("names the member that is not of its type", () => {
    const reader: JsonReader = new JsonReader({ count: 1.5, names: ["x", 1], text: 2, flag: "yes", items: {} }, "message");
    assert.throws(() => reader.integer("count"), { name: "ProtocolError", message: "message.count must be an integer" });
    assert.throws(() => reader.strings("names"), { message: "message.names must be a list of strings" });
    assert.throws(() => reader.optionalString("text"), { message: "message.text must be a string" });
    assert.throws(() => reader.nullableString("absent"), { message: "message.absent must be a string" });
    assert.throws(() => reader.boolean("flag"), { message: "message.flag must be a boolean" });
    assert.throws(() => reader.array("items"), { message: "message.items must be a list" });
    assert.throws(() => reader.json("absent"), { message: "message.absent must be an object" });
  });

  it("refuses values that are not objects", () => {
    for (const value of [null, [], "a", 1]) {
      assert.throws(() => new JsonReader(value, "document"), { name: "ProtocolError", message: "document must be an object" });
    }
    assert.throws(() => JsonReader.toJson({ a: [undefined] }, "value"), ProtocolError);
  });
});

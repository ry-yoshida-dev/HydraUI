import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ProtocolError } from "../src/protocol/ProtocolError.js";
import type { ServerMessage } from "../src/protocol/ServerMessage.js";
import { ServerMessageParser } from "../src/protocol/ServerMessageParser.js";

const PARSER: ServerMessageParser = new ServerMessageParser();

const DOCUMENT = {
  groups: [{ path: "model", options: ["resnet", "vit"], selected: "vit" }],
  root: {
    kind: "section",
    key: "",
    path: "",
    children: [
      {
        kind: "section",
        key: "model",
        path: "model",
        children: [
          { kind: "field", key: "dropout", path: "model.dropout", writer: "model/vit", type: "float", value: 0.2 },
          { kind: "field", key: "color", path: "model.color", writer: null, type: "enum", value: "RED", choices: ["RED", "GREEN"] },
          {
            kind: "field",
            key: "out",
            path: "model.out",
            writer: "model/vit",
            type: "string",
            value: "o/vit",
            interpolation: "o/${model.name}",
            interpolationTargets: ["model.name"],
          },
          { kind: "field", key: "ckpt", path: "model.ckpt", writer: "config", type: "any", value: null, isMissing: true },
        ],
      },
    ],
  },
  sources: {
    configPath: "config",
    file: "config.yaml",
    group: null,
    package: "",
    children: [{ configPath: "model/vit", file: "model/vit.yaml", group: "model", package: "model", children: [] }],
  },
  files: [
    { path: "config.yaml", isInUse: true },
    { path: "model/resnet.yaml", isInUse: false },
    { path: "model/vit.yaml", isInUse: true },
  ],
  dependencies: [{ configPath: "model/vit", targetConfigPath: "config", key: "model.width", targetKey: "width" }],
};

describe("ServerMessageParser", () => {
  it("parses documents into the domain types", () => {
    const message: ServerMessage = PARSER.parse(JSON.stringify({ type: "composed", requestId: null, document: DOCUMENT }));
    assert.ok(message.type === "composed");
    assert.equal(message.requestId, null);
    assert.deepEqual(message.document.groups, DOCUMENT.groups);
    const model = message.document.root.children[0];
    assert.ok(model?.kind === "section");
    assert.deepEqual(model.children[0], {
      kind: "field",
      key: "dropout",
      path: "model.dropout",
      writer: "model/vit",
      type: "float",
      value: 0.2,
      choices: [],
      interpolation: undefined,
      interpolationTargets: [],
      resolutionError: undefined,
      isMissing: false,
    });
    assert.deepEqual(model.children[1]?.kind === "field" && model.children[1].choices, ["RED", "GREEN"]);
    assert.equal(model.children[2]?.kind === "field" && model.children[2].interpolation, "o/${model.name}");
    assert.deepEqual(model.children[2]?.kind === "field" && model.children[2].interpolationTargets, ["model.name"]);
    assert.equal(model.children[3]?.kind === "field" && model.children[3].isMissing, true);
    assert.equal(model.children[1]?.kind === "field" && model.children[1].writer, null);
    assert.deepEqual(message.document.sources, DOCUMENT.sources);
    assert.deepEqual(message.document.files, DOCUMENT.files);
    assert.deepEqual(message.document.dependencies, DOCUMENT.dependencies);
  });

  it("parses files with their keys", () => {
    const entries = [
      { key: "name", kind: "value", type: "string", value: "vit", comment: "model name" },
      {
        key: "head",
        kind: "mapping",
        comment: null,
        entries: [{ key: "depth", kind: "value", type: "integer", value: 12, comment: null }],
      },
    ];
    assert.deepEqual(
      PARSER.parse(
        JSON.stringify({
          type: "file",
          requestId: 4,
          path: "model/vit.yaml",
          text: "name: vit\n",
          revision: "r1",
          entries,
          editScope: "values",
          doc: "# ViT",
        }),
      ),
      {
        type: "file",
        requestId: 4,
        path: "model/vit.yaml",
        text: "name: vit\n",
        revision: "r1",
        entries,
        editScope: "values",
        doc: "# ViT",
      },
    );
    assert.equal(
      PARSER.parse(
        JSON.stringify({
          type: "file",
          requestId: 4,
          path: "list.yaml",
          text: "- a\n",
          revision: "r2",
          entries: null,
          editScope: "full",
          doc: null,
        }),
      ).type,
      "file",
    );
    const edited: ServerMessage = PARSER.parse(
      JSON.stringify({ type: "file", requestId: 5, path: "a.yaml", text: "", revision: "r3", entries: null, editScope: "full" }),
    );
    assert.equal(edited.type === "file" ? edited.doc : "not a file", undefined);
  });

  it("parses how each key is written", () => {
    const message: ServerMessage = PARSER.parse(
      JSON.stringify({
        type: "file",
        requestId: 6,
        path: "a.yaml",
        text: "",
        revision: "r",
        editScope: "full",
        entries: [
          {
            key: "defaults",
            kind: "value",
            type: "other",
            value: [{ source: "file" }],
            comment: null,
            layout: {
              leadingComments: [],
              commentSpacing: null,
              itemLeadingComments: [{ identity: "source", leadingComments: ["# Where frames come from"] }],
            },
          },
          {
            key: "score",
            kind: "value",
            type: "float",
            value: 0.25,
            comment: "keep low",
            layout: { leadingComments: ["# Scores"], commentSpacing: 3 },
          },
        ],
      }),
    );
    const [defaults, score] = message.type === "file" ? (message.entries ?? []) : [];
    assert.deepEqual(defaults?.layout, {
      leadingComments: [],
      commentSpacing: undefined,
      itemLeadingComments: new Map([["source", ["# Where frames come from"]]]),
    });
    assert.deepEqual(score?.layout, { leadingComments: ["# Scores"], commentSpacing: 3, itemLeadingComments: new Map() });
    assert.throws(
      () =>
        PARSER.parse(
          JSON.stringify({
            type: "file",
            requestId: 6,
            path: "a.yaml",
            text: "",
            revision: "r",
            editScope: "full",
            entries: [{ key: "a", kind: "value", type: "integer", value: 1, comment: null, layout: { leadingComments: "#" } }],
          }),
        ),
      ProtocolError,
    );
  });

  it("parses failures", () => {
    assert.deepEqual(PARSER.parse('{"type": "failed", "requestId": 3, "message": "no"}'), { type: "failed", requestId: 3, message: "no" });
    assert.deepEqual(PARSER.parse('{"type": "composeFailed", "message": "Broken file"}'), {
      type: "composeFailed",
      message: "Broken file",
    });
  });

  it("parses file changes", () => {
    assert.deepEqual(PARSER.parse('{"type": "changed", "requestId": null, "paths": ["a.yaml"]}'), {
      type: "changed",
      requestId: null,
      paths: ["a.yaml"],
    });
  });

  it("rejects messages outside the protocol", () => {
    const invalid: readonly string[] = [
      '{"type": "changed", "requestId": null, "paths": [1]}',
      "{",
      "[]",
      '{"type": "hello"}',
      '{"type": "composeFailed"}',
      '{"type": "composed", "requestId": "1", "document": {}}',
      '{"type": "changed", "requestId": 3, "paths": ["a.yaml"]}',
      JSON.stringify({
        type: "composed",
        requestId: 1,
        document: { ...DOCUMENT, groups: [{ path: "model", options: [1], selected: null }] },
      }),
      JSON.stringify({ type: "composed", requestId: 1, document: { ...DOCUMENT, root: { kind: "field" } } }),
      JSON.stringify({ type: "composed", requestId: 1, document: { ...DOCUMENT, files: [{ path: "a.yaml" }] } }),
      JSON.stringify({ type: "composed", requestId: 1, document: { ...DOCUMENT, sources: { configPath: "config" } } }),
      '{"type": "file", "requestId": 4, "path": "a.yaml"}',
      JSON.stringify({ type: "file", requestId: 4, path: "a.yaml", text: "", revision: "r", entries: null, editScope: "keys" }),
      JSON.stringify({
        type: "file",
        requestId: 4,
        path: "a.yaml",
        text: "",
        revision: "r",
        entries: [{ key: "a", kind: "value", type: "date", value: 1, comment: null }],
      }),
      JSON.stringify({
        type: "file",
        requestId: 4,
        path: "a.yaml",
        text: "",
        revision: "r",
        entries: [{ key: "a", kind: "list", comment: null }],
      }),
      JSON.stringify({
        type: "composed",
        requestId: 1,
        document: {
          ...DOCUMENT,
          root: {
            kind: "section",
            key: "",
            path: "",
            children: [{ kind: "field", key: "a", path: "a", writer: null, type: "date", value: 1 }],
          },
        },
      }),
      JSON.stringify({
        type: "composed",
        requestId: 1,
        document: {
          ...DOCUMENT,
          root: { kind: "section", key: "", path: "", children: [{ kind: "field", key: "a", path: "a", type: "integer", value: 1 }] },
        },
      }),
      JSON.stringify({
        type: "composed",
        requestId: 1,
        document: {
          ...DOCUMENT,
          root: {
            kind: "section",
            key: "",
            path: "",
            children: [{ kind: "field", key: "a", path: "a", writer: 3, type: "integer", value: 1 }],
          },
        },
      }),
    ];
    for (const text of invalid) {
      assert.throws(() => PARSER.parse(text), ProtocolError, text);
    }
  });

  it("names the member holding an unknown name", () => {
    const field = { kind: "field", key: "a", path: "a", writer: null, type: "date", value: 1 };
    const document = { ...DOCUMENT, root: { kind: "section", key: "", path: "", children: [field] } };
    assert.throws(
      () => PARSER.parse(JSON.stringify({ type: "composed", requestId: 1, document })),
      (error: unknown) => error instanceof ProtocolError && error.message.startsWith("document.root.children[0].type must be one of"),
    );
  });
});

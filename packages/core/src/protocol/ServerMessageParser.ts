import { EDIT_SCOPES, type EditScope } from "../content/EditScope.js";
import type { FileEntry } from "../content/FileEntry.js";
import { VALUE_ENTRY_TYPES, type ValueEntryType } from "../content/ValueEntryType.js";
import type { ConfigDependency } from "../document/ConfigDependency.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";
import type { ConfigField } from "../document/ConfigField.js";
import type { ConfigFile } from "../document/ConfigFile.js";
import type { ConfigGroup } from "../document/ConfigGroup.js";
import type { ConfigNode } from "../document/ConfigNode.js";
import type { ConfigSection } from "../document/ConfigSection.js";
import type { ConfigSelection } from "../document/ConfigSelection.js";
import type { ConfigSource } from "../document/ConfigSource.js";
import { VALUE_TYPES, type ValueType } from "../document/ValueType.js";
import type { JsonValue } from "../json/JsonValue.js";
import { JsonReader } from "./JsonReader.js";
import { ProtocolError } from "./ProtocolError.js";
import type { ServerMessage } from "./ServerMessage.js";

/**
 * Parses the text messages of the config server into domain types.
 */
export class ServerMessageParser {
  /**
   * Parse one message.
   *
   * @param text - Message received from the server.
   * @returns The message.
   * @throws {@link ProtocolError} If the text is not a message of the protocol.
   */
  parse(text: string): ServerMessage {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (error: unknown) {
      throw new ProtocolError(`The server sent text that is not JSON: ${String(error)}`);
    }
    const message: JsonReader = new JsonReader(parsed, "message");
    const type: string = message.string("type");
    switch (type) {
      case "composed":
        return { type, requestId: message.nullableInteger("requestId"), document: this.document(message.member("document")) };
      case "file":
        return {
          type,
          requestId: message.integer("requestId"),
          path: message.string("path"),
          text: message.string("text"),
          revision: message.string("revision"),
          entries: message.member("entries") === null ? null : this.entries(message.array("entries"), "entries"),
          editScope: this.editScope(message.string("editScope")),
          doc: message.nullableString("doc"),
        };
      case "changed":
        return { type, requestId: null, paths: message.strings("paths") };
      case "failed":
        return { type, requestId: message.nullableInteger("requestId"), message: message.string("message") };
      default:
        throw new ProtocolError(`Unknown message type: ${type}`);
    }
  }

  private editScope(name: string): EditScope {
    const scope: EditScope | undefined = EDIT_SCOPES.find((candidate: EditScope) => candidate === name);
    if (scope === undefined) {
      throw new ProtocolError(
        `editScope must be one of ${EDIT_SCOPES.map((candidate: EditScope) => `"${candidate}"`).join(", ")}, given: ${name}`,
      );
    }
    return scope;
  }

  private entries(values: readonly unknown[], name: string): readonly FileEntry[] {
    return values.map((value: unknown, index: number) => this.entry(value, `${name}[${index}]`));
  }

  private entry(value: unknown, name: string): FileEntry {
    const entry: JsonReader = new JsonReader(value, name);
    const kind: string = entry.string("kind");
    const key: string = entry.string("key");
    const comment: string | null = entry.nullableString("comment");
    switch (kind) {
      case "mapping":
        return { kind, key, comment, entries: this.entries(entry.array("entries"), `${name}.entries`) };
      case "value": {
        const typeName: string = entry.string("type");
        const type: ValueEntryType | undefined = VALUE_ENTRY_TYPES.find((candidate: ValueEntryType) => candidate === typeName);
        if (type === undefined) {
          throw new ProtocolError(`${name}.type is not a value type: ${typeName}`);
        }
        return { kind, key, comment, type, value: entry.json("value") };
      }
      default:
        throw new ProtocolError(`${name}.kind must be "mapping" or "value", given: ${kind}`);
    }
  }

  private document(value: unknown): ConfigDocument {
    const document: JsonReader = new JsonReader(value, "document");
    const root: ConfigNode = this.node(document.member("root"), "document.root");
    if (root.kind !== "section") {
      throw new ProtocolError("document.root must be a section");
    }
    return {
      selection: this.selection(document.member("selection")),
      groups: document.array("groups").map((group: unknown, index: number) => this.group(group, `document.groups[${index}]`)),
      root,
      overrides: document.strings("overrides"),
      droppedGroups: document.strings("droppedGroups"),
      droppedValues: document.strings("droppedValues"),
      sources: this.source(document.member("sources"), "document.sources"),
      files: document.array("files").map((file: unknown, index: number) => this.file(file, `document.files[${index}]`)),
      dependencies: document
        .array("dependencies")
        .map((dependency: unknown, index: number) => this.dependency(dependency, `document.dependencies[${index}]`)),
    };
  }

  private source(value: unknown, name: string): ConfigSource {
    const source: JsonReader = new JsonReader(value, name);
    return {
      configPath: source.string("configPath"),
      file: source.nullableString("file"),
      group: source.nullableString("group"),
      package: source.string("package"),
      children: source.array("children").map((child: unknown, index: number) => this.source(child, `${name}.children[${index}]`)),
    };
  }

  private dependency(value: unknown, name: string): ConfigDependency {
    const dependency: JsonReader = new JsonReader(value, name);
    return {
      configPath: dependency.string("configPath"),
      targetConfigPath: dependency.string("targetConfigPath"),
      key: dependency.string("key"),
      targetKey: dependency.string("targetKey"),
    };
  }

  private file(value: unknown, name: string): ConfigFile {
    const file: JsonReader = new JsonReader(value, name);
    return { path: file.string("path"), isInUse: file.boolean("isInUse") };
  }

  private selection(value: unknown): ConfigSelection {
    const selection: JsonReader = new JsonReader(value, "selection");
    const groups: JsonReader = new JsonReader(selection.member("groups"), "selection.groups");
    const values: JsonReader = new JsonReader(selection.member("values"), "selection.values");
    return {
      groups: Object.fromEntries(groups.keys().map((path: string) => [path, groups.nullableString(path)])),
      values: Object.fromEntries(values.keys().map((path: string) => [path, values.json(path)])),
    };
  }

  private group(value: unknown, name: string): ConfigGroup {
    const group: JsonReader = new JsonReader(value, name);
    return {
      path: group.string("path"),
      options: group.strings("options"),
      selected: group.nullableString("selected"),
      defaultSelected: group.nullableString("defaultSelected"),
    };
  }

  private node(value: unknown, name: string): ConfigNode {
    const node: JsonReader = new JsonReader(value, name);
    const kind: string = node.string("kind");
    switch (kind) {
      case "section":
        return this.section(node, name);
      case "field":
        return this.field(node);
      default:
        throw new ProtocolError(`${name}.kind must be "section" or "field", given: ${kind}`);
    }
  }

  private section(node: JsonReader, name: string): ConfigSection {
    return {
      kind: "section",
      key: node.string("key"),
      path: node.string("path"),
      children: node.array("children").map((child: unknown, index: number) => this.node(child, `${name}.children[${index}]`)),
    };
  }

  private field(node: JsonReader): ConfigField {
    const type: string = node.string("type");
    const valueType: ValueType | undefined = VALUE_TYPES.find((candidate: ValueType) => candidate === type);
    if (valueType === undefined) {
      throw new ProtocolError(`Unknown value type: ${type}`);
    }
    const value: JsonValue = node.json("value");
    return {
      kind: "field",
      key: node.string("key"),
      path: node.string("path"),
      type: valueType,
      value,
      choices: node.member("choices") === undefined ? [] : node.strings("choices"),
      interpolation: node.optionalString("interpolation"),
      resolutionError: node.optionalString("resolutionError"),
      isMissing: node.optionalBoolean("isMissing") ?? false,
    };
  }
}

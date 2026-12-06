import { EDIT_SCOPES } from "../content/EditScope.js";
import type { EntryLayout } from "../content/EntryLayout.js";
import type { FileEntry } from "../content/FileEntry.js";
import { VALUE_ENTRY_TYPES, type ValueEntryType } from "../content/ValueEntryType.js";
import type { ConfigDependency } from "../document/ConfigDependency.js";
import type { ConfigDocument } from "../document/ConfigDocument.js";
import type { ConfigField } from "../document/ConfigField.js";
import type { ConfigFile } from "../document/ConfigFile.js";
import type { ConfigGroup } from "../document/ConfigGroup.js";
import type { ConfigNode } from "../document/ConfigNode.js";
import type { ConfigSection } from "../document/ConfigSection.js";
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
          editScope: oneOf(EDIT_SCOPES, message.string("editScope"), "message.editScope"),
          doc: message.member("doc") === undefined ? undefined : message.nullableString("doc"),
        };
      case "changed":
        if (message.member("requestId") !== null) {
          throw new ProtocolError("message.requestId of a changed message must be null");
        }
        return { type, requestId: null, paths: message.strings("paths") };
      case "failed":
        return { type, requestId: message.nullableInteger("requestId"), message: message.string("message") };
      case "composeFailed":
        return { type, message: message.string("message") };
      default:
        throw new ProtocolError(`Unknown message type: ${type}`);
    }
  }

  private entries(values: readonly unknown[], name: string): readonly FileEntry[] {
    return values.map((value: unknown, index: number) => this.entry(value, `${name}[${index}]`));
  }

  private entry(value: unknown, name: string): FileEntry {
    const entry: JsonReader = new JsonReader(value, name);
    const kind: string = entry.string("kind");
    const key: string = entry.string("key");
    const comment: string | null = entry.nullableString("comment");
    const layout: { readonly layout?: EntryLayout } =
      entry.member("layout") === undefined ? {} : { layout: this.layout(entry.member("layout"), `${name}.layout`) };
    switch (kind) {
      case "mapping":
        return { kind, key, comment, entries: this.entries(entry.array("entries"), `${name}.entries`), ...layout };
      case "value": {
        const type: ValueEntryType = oneOf(VALUE_ENTRY_TYPES, entry.string("type"), `${name}.type`);
        return { kind, key, comment, type, value: entry.json("value"), ...layout };
      }
      default:
        throw new ProtocolError(`${name}.kind must be "mapping" or "value", given: ${kind}`);
    }
  }

  private layout(value: unknown, name: string): EntryLayout {
    const layout: JsonReader = new JsonReader(value, name);
    const commentSpacing: number | null = layout.nullableInteger("commentSpacing");
    const items: readonly unknown[] = layout.member("itemLeadingComments") === undefined ? [] : layout.array("itemLeadingComments");
    return {
      leadingComments: layout.strings("leadingComments"),
      commentSpacing: commentSpacing ?? undefined,
      itemLeadingComments: new Map(
        items.map((item: unknown, index: number): [string, readonly string[]] => {
          const comments: JsonReader = new JsonReader(item, `${name}.itemLeadingComments[${index}]`);
          return [comments.string("identity"), comments.strings("leadingComments")];
        }),
      ),
    };
  }

  private document(value: unknown): ConfigDocument {
    const document: JsonReader = new JsonReader(value, "document");
    const root: ConfigNode = this.node(document.member("root"), "document.root");
    if (root.kind !== "section") {
      throw new ProtocolError("document.root must be a section");
    }
    return {
      groups: document.array("groups").map((group: unknown, index: number) => this.group(group, `document.groups[${index}]`)),
      root,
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

  private group(value: unknown, name: string): ConfigGroup {
    const group: JsonReader = new JsonReader(value, name);
    return {
      path: group.string("path"),
      options: group.strings("options"),
      selected: group.nullableString("selected"),
    };
  }

  private node(value: unknown, name: string): ConfigNode {
    const node: JsonReader = new JsonReader(value, name);
    const kind: string = node.string("kind");
    switch (kind) {
      case "section":
        return this.section(node, name);
      case "field":
        return this.field(node, name);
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

  private field(node: JsonReader, name: string): ConfigField {
    const valueType: ValueType = oneOf(VALUE_TYPES, node.string("type"), `${name}.type`);
    const value: JsonValue = node.json("value");
    return {
      kind: "field",
      key: node.string("key"),
      path: node.string("path"),
      writer: node.nullableString("writer"),
      type: valueType,
      value,
      choices: node.member("choices") === undefined ? [] : node.strings("choices"),
      interpolation: node.optionalString("interpolation"),
      interpolationTargets: node.member("interpolationTargets") === undefined ? [] : node.strings("interpolationTargets"),
      resolutionError: node.optionalString("resolutionError"),
      isMissing: node.optionalBoolean("isMissing") ?? false,
    };
  }
}

/**
 * One of a list of names.
 *
 * @param names - The names allowed.
 * @param given - Name read from the message.
 * @param member - Path of the member in error messages.
 * @returns The name, typed as one of the list.
 * @throws {@link ProtocolError} If the name is not in the list.
 */
function oneOf<TName extends string>(names: readonly TName[], given: string, member: string): TName {
  const found: TName | undefined = names.find((name: TName) => name === given);
  if (found === undefined) {
    throw new ProtocolError(`${member} must be one of ${names.map((name: TName) => `"${name}"`).join(", ")}, given: ${given}`);
  }
  return found;
}

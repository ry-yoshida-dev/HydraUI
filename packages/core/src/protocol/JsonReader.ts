import type { JsonValue } from "../json/JsonValue.js";
import { ProtocolError } from "./ProtocolError.js";

/**
 * Reads typed members of a parsed JSON object, throwing {@link ProtocolError} naming the member on mismatch.
 */
export class JsonReader {
  private readonly members: Readonly<Record<string, unknown>>;

  /**
   * @param value - Parsed JSON expected to be an object.
   * @param name - Name of the value in error messages.
   */
  constructor(
    value: unknown,
    private readonly name: string,
  ) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new ProtocolError(`${name} must be an object`);
    }
    this.members = value as Readonly<Record<string, unknown>>;
  }

  /** Raw member, for nested readers. */
  member(key: string): unknown {
    return this.members[key];
  }

  /** Keys present in the object. */
  keys(): readonly string[] {
    return Object.keys(this.members);
  }

  string(key: string): string {
    const value: unknown = this.members[key];
    if (typeof value !== "string") {
      throw this.error(key, "a string");
    }
    return value;
  }

  optionalString(key: string): string | undefined {
    const value: unknown = this.members[key];
    return value === undefined ? undefined : this.string(key);
  }

  nullableString(key: string): string | null {
    return this.members[key] === null ? null : this.string(key);
  }

  integer(key: string): number {
    const value: unknown = this.members[key];
    if (typeof value !== "number" || !Number.isInteger(value)) {
      throw this.error(key, "an integer");
    }
    return value;
  }

  nullableInteger(key: string): number | null {
    return this.members[key] === null ? null : this.integer(key);
  }

  requiredBoolean(key: string): boolean {
    const value: unknown = this.members[key];
    if (typeof value !== "boolean") {
      throw this.error(key, "a boolean");
    }
    return value;
  }

  boolean(key: string, fallback: boolean): boolean {
    const value: unknown = this.members[key];
    if (value === undefined) {
      return fallback;
    }
    if (typeof value !== "boolean") {
      throw this.error(key, "a boolean");
    }
    return value;
  }

  strings(key: string): readonly string[] {
    const value: unknown = this.members[key];
    if (!Array.isArray(value) || !value.every((item: unknown) => typeof item === "string")) {
      throw this.error(key, "a list of strings");
    }
    return value;
  }

  array(key: string): readonly unknown[] {
    const value: unknown = this.members[key];
    if (!Array.isArray(value)) {
      throw this.error(key, "a list");
    }
    return value;
  }

  json(key: string): JsonValue {
    return JsonReader.toJson(this.members[key], `${this.name}.${key}`);
  }

  /**
   * Check that a parsed value is JSON, as `JSON.parse` output always is.
   *
   * @param value - Parsed value.
   * @param name - Name of the value in error messages.
   * @returns The value typed as JSON.
   */
  static toJson(value: unknown, name: string): JsonValue {
    if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item: unknown, index: number) => JsonReader.toJson(item, `${name}[${index}]`));
    }
    const reader: JsonReader = new JsonReader(value, name);
    return Object.fromEntries(reader.keys().map((key: string) => [key, reader.json(key)]));
  }

  private error(key: string, expected: string): ProtocolError {
    return new ProtocolError(`${this.name}.${key} must be ${expected}`);
  }
}

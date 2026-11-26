import type { ValueType } from "../document/ValueType.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ValueParseResult } from "./ValueParseResult.js";

/**
 * Text form of config values, as shown in and read from text fields.
 *
 * Lists and values of unknown type are written as JSON; text that is not JSON is taken as a string where the type
 * allows it.
 */
export class ValueText {
  /**
   * Write a value for a text field.
   *
   * @param value - Value to write.
   * @param type - Type of the field; whole floats keep their `.0` so they still read as floats.
   * @returns The text.
   */
  format(value: JsonValue, type: ValueType = "any"): string {
    if (typeof value === "string") {
      return value;
    }
    if (type === "float" && typeof value === "number" && Number.isInteger(value)) {
      return value.toFixed(1);
    }
    return this.json(value);
  }

  /**
   * Read text typed into a field of the given type.
   *
   * @param text - Typed text.
   * @param type - Type of the field.
   * @returns The value, or what the text should have been.
   */
  parse(text: string, type: ValueType): ValueParseResult {
    switch (type) {
      case "integer":
      case "float":
        return this.number(text);
      case "boolean":
        return this.boolean(text);
      case "string":
      case "enum":
        return { isValid: true, value: text };
      case "list":
        return this.list(text);
      case "any":
        return this.any(text);
      default: {
        const unreachable: never = type;
        throw new TypeError(`Unknown value type: ${String(unreachable)}`);
      }
    }
  }

  private number(text: string): ValueParseResult {
    const trimmed: string = text.trim();
    const value: number = Number(trimmed);
    if (trimmed === "" || !Number.isFinite(value)) {
      return { isValid: false, expected: "number" };
    }
    return { isValid: true, value };
  }

  private boolean(text: string): ValueParseResult {
    const trimmed: string = text.trim().toLowerCase();
    if (trimmed !== "true" && trimmed !== "false") {
      return { isValid: false, expected: "boolean" };
    }
    return { isValid: true, value: trimmed === "true" };
  }

  private list(text: string): ValueParseResult {
    const parsed: JsonValue | undefined = this.parseJson(text);
    if (!Array.isArray(parsed)) {
      return { isValid: false, expected: "list" };
    }
    return { isValid: true, value: parsed };
  }

  private any(text: string): ValueParseResult {
    const parsed: JsonValue | undefined = this.parseJson(text);
    return { isValid: true, value: parsed === undefined ? text : parsed };
  }

  private parseJson(text: string): JsonValue | undefined {
    try {
      return JSON.parse(text) as JsonValue;
    } catch {
      return undefined;
    }
  }

  private json(value: JsonValue): string {
    if (value === null || typeof value !== "object") {
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      return `[${value.map((item: JsonValue) => this.json(item)).join(", ")}]`;
    }
    return `{${Object.entries(value)
      .map(([key, item]: [string, JsonValue]) => `${JSON.stringify(key)}: ${this.json(item)}`)
      .join(", ")}}`;
  }
}

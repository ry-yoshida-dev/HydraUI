import type { JsonValue } from "@hydra-ui/core";

/**
 * A value the form cannot edit written the way YAML lists and mappings read inline, as `backbone: resnet, _self_`.
 *
 * @param value - Value of the key.
 * @returns The text.
 */
export function describeValue(value: JsonValue): string {
  if (Array.isArray(value)) {
    return value.map(describeValue).join(", ");
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]: [string, JsonValue]) => `${key}: ${describeValue(item)}`)
      .join(", ");
  }
  return String(value);
}

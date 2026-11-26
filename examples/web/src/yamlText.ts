import type { ConfigNode, ConfigSection, JsonValue, ValueType } from "@hydra-ui/core";

/**
 * YAML-like text of a config tree, showing interpolations as written and missing values as `???`.
 *
 * @param section - Section to write.
 * @param depth - Indentation level.
 * @returns The text.
 */
export function yamlText(section: ConfigSection, depth: number = 0): string {
  const indent: string = "  ".repeat(depth);
  return section.children
    .map((node: ConfigNode): string => {
      switch (node.kind) {
        case "section":
          return `${indent}${node.key}:\n${yamlText(node, depth + 1)}`;
        case "field":
          return `${indent}${node.key}: ${node.isMissing ? "???" : (node.interpolation ?? scalar(node.value, node.type))}`;
        default: {
          const unreachable: never = node;
          throw new TypeError(`Unknown node: ${JSON.stringify(unreachable)}`);
        }
      }
    })
    .join("\n");
}

function scalar(value: JsonValue, type: ValueType): string {
  if (type === "float" && typeof value === "number" && Number.isInteger(value)) {
    return value.toFixed(1);
  }
  // Quote strings YAML would read as another type, such as "32".
  if (typeof value === "string" && value !== "" && !/^(?:[-+.\d]|true$|false$|null$|~$)/i.test(value)) {
    return value;
  }
  return JSON.stringify(value);
}

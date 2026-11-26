import type { ConfigField } from "./ConfigField.js";
import type { ConfigNode } from "./ConfigNode.js";
import type { ConfigSection } from "./ConfigSection.js";

/**
 * Every field of the tree by its dotted path, in document order.
 *
 * @param root - Root section of a document.
 * @returns Fields keyed by path.
 */
export function indexFields(root: ConfigSection): ReadonlyMap<string, ConfigField> {
  const fields: Map<string, ConfigField> = new Map();
  const visit = (node: ConfigNode): void => {
    if (node.kind === "field") {
      fields.set(node.path, node);
    } else {
      node.children.forEach(visit);
    }
  };
  visit(root);
  return fields;
}

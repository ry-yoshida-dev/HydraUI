import type { ConfigField } from "./ConfigField.js";
import type { ConfigSection } from "./ConfigSection.js";
import type { FlatSection } from "./FlatSection.js";

/**
 * List every section of the tree, each followed by its subsections, so that a deep config can be shown as one flat
 * list of sections headed by their paths.
 *
 * @param root - Root section of a document.
 * @returns The sections in document order, starting with the root.
 */
export function flattenSections(root: ConfigSection): readonly FlatSection[] {
  const listed: FlatSection[] = [];
  const visit = (section: ConfigSection, ancestors: readonly string[]): void => {
    const fields: ConfigField[] = [];
    const subsections: ConfigSection[] = [];
    for (const child of section.children) {
      if (child.kind === "field") {
        fields.push(child);
      } else {
        subsections.push(child);
      }
    }
    listed.push({ section, depth: ancestors.length + (section.path === "" ? 0 : 1), ancestors, fields });
    const inner: readonly string[] = section.path === "" ? ancestors : [...ancestors, section.path];
    for (const subsection of subsections) {
      visit(subsection, inner);
    }
  };
  visit(root, []);
  return listed;
}

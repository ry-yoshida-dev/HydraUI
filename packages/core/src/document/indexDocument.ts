import { listReferencedPaths } from "../interpolation/parseInterpolation.js";
import type { ConfigDocument } from "./ConfigDocument.js";
import type { ConfigField } from "./ConfigField.js";
import type { ConfigGroup } from "./ConfigGroup.js";
import type { ConfigNode } from "./ConfigNode.js";
import type { ConfigSection } from "./ConfigSection.js";
import type { DocumentIndex } from "./DocumentIndex.js";
import { groupSectionPath } from "./groupSectionPath.js";
import type { SectionSummary } from "./SectionSummary.js";

const TARGET_KEY: string = "_target_";
const PARTIAL_KEY: string = "_partial_";

/**
 * Build the lookups of a composed config in one walk over its tree.
 *
 * @param document - Composed config.
 * @returns Its fields, section summaries, reverse references and group placements.
 */
export function indexDocument(document: ConfigDocument): DocumentIndex {
  const fields: Map<string, ConfigField> = new Map();
  const sections: Map<string, SectionSummary> = new Map();
  const referencedBy: Map<string, string[]> = new Map();

  const visit = (section: ConfigSection): number => {
    let fieldCount: number = 0;
    let target: string | undefined;
    let isPartial: boolean = false;
    for (const child of section.children) {
      fieldCount += count(child);
      if (child.kind === "field" && child.key === TARGET_KEY && typeof child.value === "string") {
        target = child.value;
      } else if (child.kind === "field" && child.key === PARTIAL_KEY) {
        isPartial = child.value === true;
      }
    }
    sections.set(section.path, { path: section.path, fieldCount, target, isPartial });
    return fieldCount;
  };
  const count = (node: ConfigNode): number => {
    if (node.kind === "section") {
      return visit(node);
    }
    fields.set(node.path, node);
    if (node.interpolation !== undefined) {
      for (const path of listReferencedPaths(node.interpolation, node.path)) {
        referencedBy.set(path, [...(referencedBy.get(path) ?? []), node.path]);
      }
    }
    return 1;
  };
  visit(document.root);

  const groupsBySection: Map<string, ConfigGroup> = new Map();
  for (const group of document.groups) {
    const path: string = groupSectionPath(group.path);
    if (group.selected !== null && sections.has(path)) {
      groupsBySection.set(path, group);
    }
  }
  return { fields, sections, referencedBy, groupsBySection };
}

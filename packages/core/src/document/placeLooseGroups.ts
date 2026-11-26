import type { ConfigGroup } from "./ConfigGroup.js";
import type { DocumentIndex } from "./DocumentIndex.js";
import { groupSectionPath } from "./groupSectionPath.js";

/**
 * Place the groups that have no section of their own in the composed config: groups not in use, and options merged
 * somewhere their key does not tell, such as `_global_`. Each is listed under the deepest existing section its key
 * would be merged into, so `detector/backbone/stem` goes under `detector.backbone`; groups with no such section go to
 * the root.
 *
 * @param groups - Groups of the document, in the order to keep within a section.
 * @param index - Lookups of the same document.
 * @returns The loose groups by the path of the section listing them; the root has the empty path.
 */
export function placeLooseGroups(groups: readonly ConfigGroup[], index: DocumentIndex): ReadonlyMap<string, readonly ConfigGroup[]> {
  const placed: ReadonlySet<ConfigGroup> = new Set(index.groupsBySection.values());
  const sections: Map<string, ConfigGroup[]> = new Map();
  for (const group of groups) {
    if (placed.has(group)) {
      continue;
    }
    let parent: string = groupSectionPath(group.path);
    do {
      parent = parent.slice(0, Math.max(0, parent.lastIndexOf(".")));
    } while (parent !== "" && !index.sections.has(parent));
    sections.set(parent, [...(sections.get(parent) ?? []), group]);
  }
  return sections;
}

import type { ConfigField } from "./ConfigField.js";
import type { ConfigSection } from "./ConfigSection.js";
import type { FilteredSection } from "./FilteredSection.js";

/**
 * Keep the fields a predicate accepts and the sections holding any of them, as a tree in document order.
 *
 * @param section - Section to filter, such as the root.
 * @param isKept - Whether to keep a field.
 * @param isSectionKept - Whether to keep a section even when none of its fields are kept, such as one whose group
 *   option was changed.
 * @returns The filtered section, or undefined when nothing under it is kept. The root is always returned.
 */
export function filterSections(
  section: ConfigSection,
  isKept: (field: ConfigField) => boolean,
  isSectionKept: (section: ConfigSection) => boolean = () => false,
): FilteredSection | undefined {
  const fields: ConfigField[] = [];
  const sections: FilteredSection[] = [];
  for (const child of section.children) {
    if (child.kind === "field") {
      if (isKept(child)) {
        fields.push(child);
      }
    } else {
      const kept: FilteredSection | undefined = filterSections(child, isKept, isSectionKept);
      if (kept !== undefined) {
        sections.push(kept);
      }
    }
  }
  if (fields.length === 0 && sections.length === 0 && section.path !== "" && !isSectionKept(section)) {
    return undefined;
  }
  return { section, fields, sections };
}

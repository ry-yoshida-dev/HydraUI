import type { ConfigField, ConfigGroup, FlatSection } from "@hydra-ui/core";

import type { SheetSection } from "./SheetSection.js";

const NO_GROUPS: readonly ConfigGroup[] = [];

/**
 * Choose the sections the sheet lists: each with the groups chosen there and its own values, kept when the filter
 * keeps any of them. Sections holding nothing but subsections are left out, since every heading tells its full path.
 *
 * @param sections - Every section of the draft in document order, from `flattenSections`.
 * @param groupsBySection - Group whose option is merged at a section path.
 * @param looseGroups - Groups without a section of their own, by the path of the section listing them.
 * @param isFieldShown - Whether the filter keeps a field.
 * @param isGroupShown - Whether the filter keeps a group.
 * @returns The sections to list, in document order.
 */
export function listSheetSections(
  sections: readonly FlatSection[],
  groupsBySection: ReadonlyMap<string, ConfigGroup>,
  looseGroups: ReadonlyMap<string, readonly ConfigGroup[]>,
  isFieldShown: (field: ConfigField) => boolean,
  isGroupShown: (group: ConfigGroup) => boolean,
): readonly SheetSection[] {
  const listed: SheetSection[] = [];
  for (const flat of sections) {
    const path: string = flat.section.path;
    const own: ConfigGroup | undefined = groupsBySection.get(path);
    const groups: readonly ConfigGroup[] = [...(own === undefined ? [] : [own]), ...(looseGroups.get(path) ?? NO_GROUPS)].filter(
      isGroupShown,
    );
    const fields: readonly ConfigField[] = flat.fields.filter(isFieldShown);
    if (groups.length > 0 || fields.length > 0) {
      listed.push({ path, key: flat.section.key, depth: flat.depth, ancestors: flat.ancestors, groups, fields });
    }
  }
  return listed;
}

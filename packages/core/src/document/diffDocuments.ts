import { jsonEquals } from "../json/jsonEquals.js";
import type { ConfigDocument } from "./ConfigDocument.js";
import type { ConfigField } from "./ConfigField.js";
import type { ConfigGroup } from "./ConfigGroup.js";
import type { DocumentChange } from "./DocumentChange.js";
import { indexFields } from "./indexFields.js";

/**
 * What changes between two composed configs: group options first, then resolved values, each in the order of
 * `after` followed by what only `before` has.
 *
 * @param before - Config the comparison starts from, such as the one the application runs with.
 * @param after - Config it ends at, such as the draft.
 * @returns The changes; empty when both compose to the same config.
 */
export function diffDocuments(before: ConfigDocument, after: ConfigDocument): readonly DocumentChange[] {
  const groupsBefore: ReadonlyMap<string, ConfigGroup> = new Map(before.groups.map((group: ConfigGroup) => [group.path, group]));
  const groupsAfter: ReadonlyMap<string, ConfigGroup> = new Map(after.groups.map((group: ConfigGroup) => [group.path, group]));
  const changes: DocumentChange[] = [];
  for (const path of union(groupsAfter.keys(), groupsBefore.keys())) {
    const from: string | null | undefined = groupsBefore.get(path)?.selected;
    const to: string | null | undefined = groupsAfter.get(path)?.selected;
    if ((from ?? null) !== (to ?? null)) {
      changes.push({ kind: "group", path, before: from, after: to });
    }
  }
  const fieldsBefore: ReadonlyMap<string, ConfigField> = indexFields(before.root);
  const fieldsAfter: ReadonlyMap<string, ConfigField> = indexFields(after.root);
  for (const path of union(fieldsAfter.keys(), fieldsBefore.keys())) {
    const from: ConfigField | undefined = fieldsBefore.get(path);
    const to: ConfigField | undefined = fieldsAfter.get(path);
    if (from === undefined || to === undefined || !jsonEquals(from.value, to.value)) {
      changes.push({ kind: "value", path, before: from?.value, after: to?.value });
    }
  }
  return changes;
}

function union(first: Iterable<string>, second: Iterable<string>): readonly string[] {
  return [...new Set([...first, ...second])];
}

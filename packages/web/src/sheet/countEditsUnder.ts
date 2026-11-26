import { groupSectionPath, type ConfigSelection } from "@hydra-ui/core";

/**
 * Number of edited values under a section and edited groups whose option is merged there.
 *
 * @param selection - Edits being made.
 * @param path - Dotted section path; the empty path counts every edit.
 * @returns The number of edits.
 */
export function countEditsUnder(selection: ConfigSelection, path: string): number {
  const isInside = (candidate: string): boolean => path === "" || candidate === path || candidate.startsWith(`${path}.`);
  return (
    Object.keys(selection.values).filter(isInside).length +
    Object.keys(selection.groups).filter((key: string) => isInside(groupSectionPath(key))).length
  );
}

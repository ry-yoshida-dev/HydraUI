import type { DependencyLink } from "@hydra-ui/core";

import type { DependencyRole } from "./DependencyRole.js";

/**
 * How a link relates to the chosen configs: `uses` when it starts at one of them, `usedBy` when it points to one.
 *
 * @param link - Link between two configs.
 * @param selectedPaths - Config paths of the chosen file.
 * @returns The role, or undefined for a link not touching the chosen configs.
 */
export function linkRoleOf(link: DependencyLink, selectedPaths: ReadonlySet<string>): DependencyRole | undefined {
  if (selectedPaths.has(link.configPath)) {
    return "uses";
  }
  return selectedPaths.has(link.targetConfigPath) ? "usedBy" : undefined;
}

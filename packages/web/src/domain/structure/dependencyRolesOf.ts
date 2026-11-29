import type { DependencyLink } from "@hydra-ui/core";

import type { DependencyRole } from "./DependencyRole.js";

/**
 * How each config linked to the chosen configs relates to them. A config both read by and reading the chosen configs
 * counts as read by them.
 *
 * @param links - Links between configs.
 * @param selectedPaths - Config paths of the chosen file.
 * @returns The role of each config linked to the chosen ones, without the chosen ones themselves.
 */
export function dependencyRolesOf(
  links: readonly DependencyLink[],
  selectedPaths: ReadonlySet<string>,
): ReadonlyMap<string, DependencyRole> {
  const found = new Map<string, DependencyRole>();
  for (const link of links) {
    if (selectedPaths.has(link.configPath) && !selectedPaths.has(link.targetConfigPath)) {
      found.set(link.targetConfigPath, "uses");
    } else if (selectedPaths.has(link.targetConfigPath) && !selectedPaths.has(link.configPath) && !found.has(link.configPath)) {
      found.set(link.configPath, "usedBy");
    }
  }
  return found;
}

import type { ConfigDependency } from "./ConfigDependency.js";
import type { DependencyLink } from "./DependencyLink.js";

/**
 * Group dependencies by the pair of configs they join, so that each pair is drawn once.
 *
 * @param dependencies - Dependencies of a document.
 * @returns One link per pair of configs, in the order each pair first appears.
 */
export function linkDependencies(dependencies: readonly ConfigDependency[]): readonly DependencyLink[] {
  const links = new Map<string, { configPath: string; targetConfigPath: string; dependencies: ConfigDependency[] }>();
  for (const dependency of dependencies) {
    const pair: string = JSON.stringify([dependency.configPath, dependency.targetConfigPath]);
    const link = links.get(pair);
    if (link === undefined) {
      links.set(pair, { configPath: dependency.configPath, targetConfigPath: dependency.targetConfigPath, dependencies: [dependency] });
    } else {
      link.dependencies.push(dependency);
    }
  }
  return [...links.values()];
}

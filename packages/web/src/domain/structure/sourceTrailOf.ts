import type { ConfigSource } from "@hydra-ui/core";

/**
 * Configs from the primary config down to the one of a config path, each loading the next.
 *
 * @param root - The primary config.
 * @param configPath - Config path to find.
 * @returns The configs, the one found last; undefined if no config of the map has the config path.
 */
export function sourceTrailOf(root: ConfigSource, configPath: string): readonly ConfigSource[] | undefined {
  if (root.configPath === configPath) {
    return [root];
  }
  for (const child of root.children) {
    const below: readonly ConfigSource[] | undefined = sourceTrailOf(child, configPath);
    if (below !== undefined) {
      return [root, ...below];
    }
  }
  return undefined;
}

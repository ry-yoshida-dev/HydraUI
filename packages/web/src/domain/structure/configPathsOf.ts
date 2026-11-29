import type { ConfigSource } from "@hydra-ui/core";

/**
 * Config paths of every loaded config written in a file; a file loaded twice, such as under two packages, has two.
 *
 * @param sources - Loaded configs, such as a document's `sources`.
 * @param file - File relative to the config directory; undefined matches nothing.
 * @returns The config paths.
 */
export function configPathsOf(sources: ConfigSource, file: string | undefined): ReadonlySet<string> {
  const found = new Set<string>();
  if (file === undefined) {
    return found;
  }
  const pending: ConfigSource[] = [sources];
  for (let node: ConfigSource | undefined = pending.pop(); node !== undefined; node = pending.pop()) {
    if (node.file === file) {
      found.add(node.configPath);
    }
    pending.push(...node.children);
  }
  return found;
}

import type { ConfigSource } from "@hydra-ui/core";

/**
 * Loaded configs written in a file, in Hydra's order: a config before the configs it loads, and those in the order it
 * loads them. A file loaded twice, such as under two packages, has two.
 *
 * @param source - The primary config, with the configs it loads, such as a document's `sources`.
 * @param file - File relative to the config directory.
 * @returns The configs.
 */
export function sourcesOfFile(source: ConfigSource, file: string): readonly ConfigSource[] {
  const found: ConfigSource[] = [];
  const pending: ConfigSource[] = [source];
  for (let node: ConfigSource | undefined = pending.pop(); node !== undefined; node = pending.pop()) {
    if (node.file === file) {
      found.push(node);
    }
    // Pushed in reverse so that the first child is taken next.
    for (let at: number = node.children.length - 1; at >= 0; at--) {
      const child: ConfigSource | undefined = node.children[at];
      if (child !== undefined) {
        pending.push(child);
      }
    }
  }
  return found;
}

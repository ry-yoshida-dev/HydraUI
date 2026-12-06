import type { ConfigSource } from "@hydra-ui/core";

import { sourcesOfFile } from "@/domain/sources/sourcesOfFile.js";

/**
 * Config paths of every loaded config written in a file; a file loaded twice, such as under two packages, has two.
 *
 * @param sources - Loaded configs, such as a document's `sources`.
 * @param file - File relative to the config directory; undefined matches nothing.
 * @returns The config paths.
 */
export function configPathsOf(sources: ConfigSource, file: string | undefined): ReadonlySet<string> {
  if (file === undefined) {
    return new Set();
  }
  return new Set(sourcesOfFile(sources, file).map((source: ConfigSource) => source.configPath));
}

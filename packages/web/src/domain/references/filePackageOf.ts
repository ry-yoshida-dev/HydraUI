import type { ConfigSource } from "@hydra-ui/core";

/**
 * Dotted path a file is merged at in the config as composed: where it is first loaded, searching the configs in
 * Hydra's order.
 *
 * @param source - The primary config, with the configs it loads.
 * @param path - File relative to the config directory.
 * @returns The path, empty for the top of the config, or undefined if the config does not load the file.
 */
export function filePackageOf(source: ConfigSource, path: string): string | undefined {
  if (source.file === path) {
    return source.package;
  }
  for (const child of source.children) {
    const found: string | undefined = filePackageOf(child, path);
    if (found !== undefined) {
      return found;
    }
  }
  return undefined;
}

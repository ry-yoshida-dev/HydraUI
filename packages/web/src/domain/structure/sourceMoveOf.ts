import type { ConfigSource } from "@hydra-ui/core";

import { sourceTrailOf } from "./sourceTrailOf.js";

/**
 * Config a key moves to on the structure map, following how configs load each other as the map draws it: → to the
 * first config the defaults list loads, ← to the config loading it, ↑ and ↓ to the config loaded before or after it by
 * the same config, and Home to the primary config.
 *
 * @param root - The primary config.
 * @param configPath - Config path of the config with the focus.
 * @param key - The key pressed, as `KeyboardEvent.key`.
 * @returns Config path to move to; undefined where the key does not move, such as past the last config of a list or for
 *   a config path not in the map.
 */
export function sourceMoveOf(root: ConfigSource, configPath: string, key: string): string | undefined {
  const trail: readonly ConfigSource[] | undefined = sourceTrailOf(root, configPath);
  const source: ConfigSource | undefined = trail?.at(-1);
  if (trail === undefined || source === undefined) {
    return undefined;
  }
  const parent: ConfigSource | undefined = trail.at(-2);
  const siblings: readonly ConfigSource[] = parent?.children ?? [];
  const index: number = siblings.indexOf(source);
  switch (key) {
    case "ArrowRight":
      return source.children[0]?.configPath;
    case "ArrowLeft":
      return parent?.configPath;
    case "ArrowUp":
      return index > 0 ? siblings[index - 1]?.configPath : undefined;
    case "ArrowDown":
      return siblings[index + 1]?.configPath;
    case "Home":
      return source === root ? undefined : root.configPath;
    default:
      return undefined;
  }
}

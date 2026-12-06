import type { FileDraft } from "@hydra-ui/core";
import { useCallback, useMemo, useState } from "react";

import type { LevelNavigation } from "./LevelNavigation.js";

const TOP: readonly string[] = [];

/**
 * The level of keys shown of each file, so that a file shown again opens where it was left. A level its file no longer
 * has, as after its key was deleted, shows the top of the file instead.
 *
 * @param path - File shown; undefined while none is.
 * @param draft - Keys of the file as edited; undefined while none are read.
 * @returns The level shown and a way to show another; the same object until the level or the file changes.
 */
export function useLevels(path: string | undefined, draft: FileDraft | undefined): LevelNavigation {
  const [levels, setLevels] = useState<ReadonlyMap<string, readonly string[]>>(new Map());
  const stored: readonly string[] = path === undefined ? TOP : (levels.get(path) ?? TOP);
  const level: readonly string[] = draft?.entriesAt(stored) === undefined ? TOP : stored;
  const show = useCallback(
    (to: readonly string[]): void => {
      if (path !== undefined) {
        setLevels((previous: ReadonlyMap<string, readonly string[]>) => new Map(previous).set(path, to));
      }
    },
    [path],
  );
  return useMemo(() => ({ level, show }), [level, show]);
}

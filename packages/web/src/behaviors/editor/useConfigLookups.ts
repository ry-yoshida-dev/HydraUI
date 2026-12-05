import {
  optionsByFolderOf,
  type ConfigFile,
  type ConfigNode,
  type ConfigSection,
  type ConfigSource,
  type SessionSnapshot,
} from "@hydra-ui/core";
import { useMemo } from "react";

import { filePackageOf } from "@/domain/references/filePackageOf.js";
import type { ConfigLookups } from "./ConfigLookups.js";

const NO_FILES: readonly ConfigFile[] = [];

/**
 * What the rows of a file look up in the config directory and the config as composed, worked out again only when the
 * session's document changes.
 *
 * @param snapshot - The session's state.
 * @param path - File shown; undefined while none is read.
 * @returns The lookups.
 */
export function useConfigLookups(snapshot: SessionSnapshot, path: string | undefined): ConfigLookups {
  const files: readonly ConfigFile[] = snapshot.document?.files ?? NO_FILES;
  const optionsByFolder: ReadonlyMap<string, readonly string[]> = useMemo(() => optionsByFolderOf(files), [files]);
  const filePaths: ReadonlySet<string> = useMemo(() => new Set(files.map((candidate: ConfigFile) => candidate.path)), [files]);
  const composedRoot: ConfigSection | undefined = snapshot.document?.root;
  const topKeys: ReadonlySet<string> = useMemo(
    () => new Set((composedRoot?.children ?? []).map((node: ConfigNode) => node.key)),
    [composedRoot],
  );
  const sources: ConfigSource | undefined = snapshot.document?.sources;
  const filePackage: string | undefined = sources === undefined || path === undefined ? undefined : filePackageOf(sources, path);
  return { optionsByFolder, filePaths, topKeys, filePackage };
}

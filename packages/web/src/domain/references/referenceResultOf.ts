import { DEFAULTS_KEY, type FileEntry } from "@hydra-ui/core";

import { describeValue } from "@/domain/entries/describeValue.js";
import type { ReferenceResultInput } from "./ReferenceResultInput.js";
import type { ReferenceResultLine } from "./ReferenceResultLine.js";

/**
 * Lines of the config a new reference would give, around the keys it writes: the keys leading to the file listing
 * it, then for a config under a key that key and the config's keys, for one at the file's level the config's keys
 * beside the file's own, and for one at the top of the config its keys there. The keys the file's references place and
 * the file's own keys are shown around them so that the level reads in context. A file at the top of the config, or one the config does not load, has no keys leading to it;
 * at the top of the config the file's level and the top are the same.
 *
 * @param input - The reference and what it is placed among.
 * @returns The lines in the order shown.
 */
export function referenceResultOf(input: ReferenceResultInput): readonly ReferenceResultLine[] {
  const { destination, filePackage } = input;
  const incoming: readonly FileEntry[] = withoutDefaults(input.incoming);
  const own: readonly FileEntry[] = withoutDefaults(input.fileEntries);
  const path: readonly string[] = filePackage === undefined || filePackage === "" ? [] : filePackage.split(".");
  const isAtTop: boolean = filePackage === "";
  if (destination.kind === "global" && !isAtTop) {
    return [
      ...incoming.map((entry: FileEntry) => keyLine(entry, 0, true, input.topKeys.has(entry.key) ? "alsoAtTop" : undefined)),
      { kind: "more", depth: 0 },
    ];
  }
  const depth: number = path.length;
  const referenced: readonly ReferenceResultLine[] = input.referencedKeys.map((key: string): ReferenceResultLine => ({
    kind: "key",
    depth,
    key,
    value: "{…}",
    isNew: false,
    clash: undefined,
  }));
  const leading: ReferenceResultLine[] = path.map((key: string, at: number): ReferenceResultLine => ({
    kind: "key",
    depth: at,
    key,
    value: undefined,
    isNew: false,
    clash: undefined,
  }));
  if (destination.kind === "key") {
    return [
      ...leading,
      ...referenced,
      { kind: "key", depth, key: destination.key, value: undefined, isNew: true, clash: undefined },
      ...incoming.map((entry: FileEntry) => keyLine(entry, depth + 1, true, undefined)),
      ...own.map((entry: FileEntry) => keyLine(entry, depth, false, undefined)),
    ];
  }
  // The reference goes before `_self_`, so where both write a key the file's own value is kept.
  const ownKeys: ReadonlySet<string> = new Set(own.map((entry: FileEntry) => entry.key));
  const incomingKeys: ReadonlySet<string> = new Set(incoming.map((entry: FileEntry) => entry.key));
  return [
    ...leading,
    ...referenced,
    ...incoming.filter((entry: FileEntry) => !ownKeys.has(entry.key)).map((entry: FileEntry) => keyLine(entry, depth, true, undefined)),
    ...own.map((entry: FileEntry) => keyLine(entry, depth, false, incomingKeys.has(entry.key) ? "fileWins" : undefined)),
  ];
}

function keyLine(entry: FileEntry, depth: number, isNew: boolean, clash: "fileWins" | "alsoAtTop" | undefined): ReferenceResultLine {
  return {
    kind: "key",
    depth,
    key: entry.key,
    value: entry.kind === "mapping" ? "{…}" : Array.isArray(entry.value) ? `[${describeValue(entry.value)}]` : describeValue(entry.value),
    isNew,
    clash,
  };
}

function withoutDefaults(entries: readonly FileEntry[]): readonly FileEntry[] {
  return entries.filter((entry: FileEntry) => entry.key !== DEFAULTS_KEY);
}

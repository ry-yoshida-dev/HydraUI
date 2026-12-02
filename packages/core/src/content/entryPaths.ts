import type { FileEntry } from "./FileEntry.js";

/**
 * Key at a path.
 *
 * @param entries - Keys at the top of the file.
 * @param path - Keys leading to the key.
 * @returns The key, or undefined if none is there.
 */
export function findEntry(entries: readonly FileEntry[], path: readonly string[]): FileEntry | undefined {
  const [first, ...rest] = path;
  const entry: FileEntry | undefined = entries.find((candidate: FileEntry) => candidate.key === first);
  if (entry === undefined || rest.length === 0) {
    return entry;
  }
  return entry.kind === "mapping" ? findEntry(entry.entries, rest) : undefined;
}

/**
 * Keys with the key at a path changed; unchanged if no key is there.
 *
 * @param entries - Keys at the top of the file.
 * @param path - Keys leading to the key.
 * @param change - Makes the new key from the old one.
 * @returns The new keys.
 */
export function replacingEntry(
  entries: readonly FileEntry[],
  path: readonly string[],
  change: (entry: FileEntry) => FileEntry,
): readonly FileEntry[] {
  const [first, ...rest] = path;
  return entries.map((entry: FileEntry) => {
    if (entry.key !== first) {
      return entry;
    }
    if (rest.length === 0) {
      return change(entry);
    }
    return entry.kind === "mapping" ? { ...entry, entries: replacingEntry(entry.entries, rest, change) } : entry;
  });
}

/**
 * Keys with a key added to a mapping, before a sibling or at the end; unchanged if no mapping is there.
 *
 * @param entries - Keys at the top of the file.
 * @param parent - Keys leading to the mapping; empty for the top of the file.
 * @param added - The key to add.
 * @param before - Key of the sibling to add it before; at the end when undefined or not in the mapping.
 * @returns The new keys.
 */
export function addingEntry(
  entries: readonly FileEntry[],
  parent: readonly string[],
  added: FileEntry,
  before?: string,
): readonly FileEntry[] {
  const inserting = (siblings: readonly FileEntry[]): readonly FileEntry[] => {
    const at: number = before === undefined ? -1 : siblings.findIndex((sibling: FileEntry) => sibling.key === before);
    return at < 0 ? [...siblings, added] : [...siblings.slice(0, at), added, ...siblings.slice(at)];
  };
  if (parent.length === 0) {
    return inserting(entries);
  }
  return replacingEntry(entries, parent, (mapping: FileEntry) =>
    mapping.kind === "mapping" ? { ...mapping, entries: inserting(mapping.entries) } : mapping,
  );
}

/**
 * Keys without the key at a path and everything under it; unchanged if no key is there.
 *
 * @param entries - Keys at the top of the file.
 * @param path - Keys leading to the key.
 * @returns The new keys.
 */
export function removingEntry(entries: readonly FileEntry[], path: readonly string[]): readonly FileEntry[] {
  const [first, ...rest] = path;
  if (rest.length === 0) {
    return entries.filter((entry: FileEntry) => entry.key !== first);
  }
  return entries.map((entry: FileEntry) =>
    entry.key === first && entry.kind === "mapping" ? { ...entry, entries: removingEntry(entry.entries, rest) } : entry,
  );
}

import type { ConfigReference, FileEntry } from "@hydra-ui/core";

/**
 * Keys an explanation of a file can name in its headings: the path of every key from the top of the file joined with
 * `.`, and the key of every reference of its defaults list, as written and as its identity without a keyword.
 *
 * @param entries - Keys at the top of the file.
 * @param references - References of its defaults list.
 * @returns The keys.
 */
export function docKeysOf(entries: readonly FileEntry[], references: readonly ConfigReference[]): ReadonlySet<string> {
  const keys = new Set<string>(references.flatMap((reference: ConfigReference) => [reference.key, reference.identity]));
  const pending: { readonly prefix: string; readonly entries: readonly FileEntry[] }[] = [{ prefix: "", entries }];
  for (let level = pending.pop(); level !== undefined; level = pending.pop()) {
    for (const entry of level.entries) {
      const key: string = `${level.prefix}${entry.key}`;
      keys.add(key);
      if (entry.kind === "mapping") {
        pending.push({ prefix: `${key}.`, entries: entry.entries });
      }
    }
  }
  return keys;
}

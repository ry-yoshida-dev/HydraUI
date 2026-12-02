import { DEFAULTS_KEY } from "../references/defaultsList.js";
import { readDefaultsEntry } from "../references/readDefaultsEntry.js";
import type { DefaultsEntry } from "../references/DefaultsEntry.js";
import { splitYamlLines } from "../yaml/splitYamlLines.js";
import type { YamlLine } from "../yaml/YamlLine.js";
import type { YamlToken } from "../yaml/YamlToken.js";
import type { EntryLayout } from "./EntryLayout.js";
import type { FileEntry } from "./FileEntry.js";

const BLOCK_SCALAR: RegExp = /^[|>][-+0-9]*$/;

/** What holds the lines below it, until a line indented as far or less. */
type Holder =
  | { readonly kind: "key"; readonly indent: number; readonly path: readonly string[] | null }
  | { readonly kind: "item" | "block"; readonly indent: number };

interface LineLayout {
  readonly leadingComments: readonly string[];
  readonly commentSpacing: number | undefined;
}

/**
 * Keys of a file with how each is written, read from the file's text: the comment lines right above it and the spaces
 * before its end-of-line comment, and for the defaults list the comment lines above each entry. Keys written inside
 * flow collections or list items have no lines of their own and get no layout.
 *
 * @param entries - Keys of the file, as the server reads them.
 * @param text - Text of the file.
 * @returns The keys with their layouts.
 */
export function withLayouts(entries: readonly FileEntry[], text: string): readonly FileEntry[] {
  const { keys, items } = readLayouts(text);
  return attach(entries, [], keys, items);
}

function attach(
  entries: readonly FileEntry[],
  prefix: readonly string[],
  keys: ReadonlyMap<string, LineLayout>,
  items: ReadonlyMap<string, readonly string[]>,
): readonly FileEntry[] {
  return entries.map((entry: FileEntry): FileEntry => {
    const path: readonly string[] = [...prefix, entry.key];
    const line: LineLayout | undefined = keys.get(JSON.stringify(path));
    const isDefaults: boolean = prefix.length === 0 && entry.key === DEFAULTS_KEY;
    const layout: EntryLayout | undefined =
      line === undefined ? undefined : { ...line, itemLeadingComments: isDefaults ? items : new Map() };
    const placed: FileEntry = layout === undefined ? entry : { ...entry, layout };
    return placed.kind === "mapping" ? { ...placed, entries: attach(placed.entries, path, keys, items) } : placed;
  });
}

function readLayouts(text: string): { keys: ReadonlyMap<string, LineLayout>; items: ReadonlyMap<string, readonly string[]> } {
  const rows: readonly string[] = text.split(/\r?\n/);
  const lines: readonly YamlLine[] = splitYamlLines(text);
  const keys: Map<string, LineLayout> = new Map();
  const items: Map<string, readonly string[]> = new Map();
  const holders: Holder[] = [];
  const firstContent: number = rows.findIndex(holdsContent);
  // The comment lines opening the file stay with the file, so the first key never takes them.
  const leadingOf = (index: number, indent: number): readonly string[] =>
    index === firstContent ? [] : commentsAbove(rows, index, indent);
  rows.forEach((row: string, index: number) => {
    if (!holdsContent(row)) {
      return;
    }
    const indent: number = row.length - row.trimStart().length;
    const tokens: readonly YamlToken[] = lines[index]?.tokens ?? [];
    const top: Holder | undefined = holders.at(-1);
    if (top?.kind === "block") {
      if (indent > top.indent) {
        return;
      }
      holders.pop();
    }
    const [first, second] = tokens;
    if (first?.kind === "punctuation" && first.text.startsWith("-")) {
      popWhile(holders, (holder: Holder) => (holder.kind === "key" ? holder.indent > indent : holder.indent >= indent));
      const owner: Holder | undefined = holders.at(-1);
      const isDefaultsItem: boolean = owner?.kind === "key" && owner.path?.length === 1 && owner.path[0] === DEFAULTS_KEY;
      if (isDefaultsItem && second?.kind === "key") {
        const entry: DefaultsEntry | undefined = readDefaultsEntry({ [unquote(second.text)]: null });
        if (entry !== undefined && !items.has(entry.identity)) {
          items.set(entry.identity, leadingOf(index, indent));
        }
      }
      holders.push({ kind: "item", indent });
      return;
    }
    if (first?.kind !== "key") {
      return;
    }
    popWhile(holders, (holder: Holder) => holder.indent >= indent);
    const parent: Holder | undefined = holders.at(-1);
    const parentPath: readonly string[] | null = parent === undefined ? [] : parent.kind === "key" ? parent.path : null;
    const path: readonly string[] | null = parentPath === null ? null : [...parentPath, unquote(first.text)];
    if (path !== null && !keys.has(JSON.stringify(path))) {
      keys.set(JSON.stringify(path), { leadingComments: leadingOf(index, indent), commentSpacing: commentSpacingOf(tokens) });
    }
    holders.push({ kind: "key", indent, path });
    const value: YamlToken | undefined = tokens.find((token: YamlToken, at: number) => at > 1 && token.kind !== "space");
    if (value !== undefined && value.kind !== "comment" && BLOCK_SCALAR.test(value.text)) {
      holders.push({ kind: "block", indent });
    }
  });
  return { keys, items };
}

function popWhile(holders: Holder[], isDone: (holder: Holder) => boolean): void {
  let top: Holder | undefined = holders.at(-1);
  while (top !== undefined && isDone(top)) {
    holders.pop();
    top = holders.at(-1);
  }
}

function commentsAbove(rows: readonly string[], index: number, indent: number): readonly string[] {
  const comments: string[] = [];
  for (let above: number = index - 1; above >= 0; above--) {
    const row: string = rows[above] ?? "";
    const content: string = row.trimStart();
    if (!content.startsWith("#") || row.length - content.length !== indent) {
      break;
    }
    comments.unshift(content);
  }
  return comments;
}

function commentSpacingOf(tokens: readonly YamlToken[]): number | undefined {
  const comment: YamlToken | undefined = tokens.at(-1);
  const space: YamlToken | undefined = tokens.at(-2);
  return comment?.kind === "comment" && space?.kind === "space" && tokens.length > 2 ? space.text.length : undefined;
}

function holdsContent(row: string): boolean {
  const content: string = row.trimStart();
  return content !== "" && !content.startsWith("#");
}

function unquote(key: string): string {
  if (key.startsWith('"') && key.endsWith('"') && key.length >= 2) {
    try {
      const value: unknown = JSON.parse(key);
      return typeof value === "string" ? value : key;
    } catch {
      return key;
    }
  }
  return key.startsWith("'") && key.endsWith("'") && key.length >= 2 ? key.slice(1, -1).replaceAll("''", "'") : key;
}

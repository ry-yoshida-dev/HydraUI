import type { LineChange } from "./LineChange.js";

/** Most cells of the table comparing the lines between the common start and end, about 4 MB. */
const MAX_TABLE_CELLS = 1_000_000;

/**
 * Lines that differ between two versions of a file, in file order. Lines both versions keep at the start and the end
 * are left out first; the lines in between are compared through their longest common subsequence. Where that part is
 * too long to compare, every line of it is reported, the removed before the added, so the memory used stays bounded.
 *
 * @param before - Text shown until now.
 * @param after - Text the file holds now.
 * @returns Removed and added lines; empty when the texts have the same lines.
 */
export function diffLines(before: string, after: string): readonly LineChange[] {
  const old: readonly string[] = linesOf(before);
  const current: readonly string[] = linesOf(after);
  let start: number = 0;
  while (start < old.length && start < current.length && old[start] === current[start]) {
    start += 1;
  }
  let oldEnd: number = old.length;
  let currentEnd: number = current.length;
  while (oldEnd > start && currentEnd > start && old[oldEnd - 1] === current[currentEnd - 1]) {
    oldEnd -= 1;
    currentEnd -= 1;
  }
  const removedCount: number = oldEnd - start;
  const addedCount: number = currentEnd - start;
  if ((removedCount + 1) * (addedCount + 1) > MAX_TABLE_CELLS) {
    return [
      ...old.slice(start, oldEnd).map((text: string, index: number): LineChange => ({ kind: "removed", line: start + index + 1, text })),
      ...current
        .slice(start, currentEnd)
        .map((text: string, index: number): LineChange => ({ kind: "added", line: start + index + 1, text })),
    ];
  }
  return compared(old.slice(start, oldEnd), current.slice(start, currentEnd), start);
}

function compared(old: readonly string[], current: readonly string[], offset: number): readonly LineChange[] {
  const width: number = current.length + 1;
  // common(i, j): length of the longest common subsequence of old[i..] and current[j..].
  const table: Uint32Array = new Uint32Array((old.length + 1) * width);
  const common = (i: number, j: number): number => table[i * width + j] ?? 0;
  for (let i: number = old.length - 1; i >= 0; i -= 1) {
    for (let j: number = current.length - 1; j >= 0; j -= 1) {
      table[i * width + j] = old[i] === current[j] ? common(i + 1, j + 1) + 1 : Math.max(common(i + 1, j), common(i, j + 1));
    }
  }
  const changes: LineChange[] = [];
  let i: number = 0;
  let j: number = 0;
  while (i < old.length || j < current.length) {
    const oldLine: string | undefined = old[i];
    const currentLine: string | undefined = current[j];
    if (oldLine !== undefined && oldLine === currentLine) {
      i += 1;
      j += 1;
    } else if (oldLine !== undefined && (currentLine === undefined || common(i + 1, j) >= common(i, j + 1))) {
      // Removed lines go before the lines added in their place.
      changes.push({ kind: "removed", line: offset + i + 1, text: oldLine });
      i += 1;
    } else {
      changes.push({ kind: "added", line: offset + j + 1, text: currentLine ?? "" });
      j += 1;
    }
  }
  return changes;
}

function linesOf(text: string): readonly string[] {
  return text === "" ? [] : text.replace(/\n$/, "").split("\n");
}

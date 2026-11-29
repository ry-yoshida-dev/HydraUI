import type { LineChange } from "./LineChange.js";

/**
 * Lines that differ between two versions of a file, in file order, through the longest common subsequence of lines.
 * Lines both versions keep are left out.
 *
 * @param before - Text shown until now.
 * @param after - Text the file holds now.
 * @returns Removed and added lines; empty when the texts have the same lines.
 */
export function diffLines(before: string, after: string): readonly LineChange[] {
  const old: readonly string[] = linesOf(before);
  const current: readonly string[] = linesOf(after);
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
      changes.push({ kind: "removed", line: i + 1, text: oldLine });
      i += 1;
    } else {
      changes.push({ kind: "added", line: j + 1, text: currentLine ?? "" });
      j += 1;
    }
  }
  return changes;
}

function linesOf(text: string): readonly string[] {
  return text === "" ? [] : text.replace(/\n$/, "").split("\n");
}

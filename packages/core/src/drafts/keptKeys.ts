import type { FileEntry } from "../content/FileEntry.js";

/**
 * Keys of a mapping that stay where they are when the saved keys are turned into the edited ones; every other key is
 * removed and added again where it is drafted. A key stays when it is of the same kind on both sides, was not added
 * anew (an edited key without a layout where the saved one has one, as after removing it and adding it back), and
 * keeps its order among the keys that stay, the most of them that can.
 *
 * @param saved - Keys of the mapping as saved.
 * @param edited - Keys of the mapping as edited.
 * @returns The keys that stay.
 */
export function keptKeys(saved: readonly FileEntry[], edited: readonly FileEntry[]): ReadonlySet<string> {
  const savedIndex: ReadonlyMap<string, number> = new Map(saved.map((entry: FileEntry, index: number) => [entry.key, index]));
  const candidates: { readonly key: string; readonly at: number }[] = edited.flatMap((after: FileEntry) => {
    const at: number | undefined = savedIndex.get(after.key);
    const before: FileEntry | undefined = at === undefined ? undefined : saved[at];
    return at !== undefined && before !== undefined && isSameKey(before, after) ? [{ key: after.key, at }] : [];
  });
  return new Set(
    longestIncreasing(candidates.map(({ at }) => at)).flatMap((index: number) => {
      const candidate: { readonly key: string } | undefined = candidates[index];
      return candidate === undefined ? [] : [candidate.key];
    }),
  );
}

function isSameKey(before: FileEntry, after: FileEntry): boolean {
  return before.kind === after.kind && (after.layout !== undefined || before.layout === undefined);
}

/**
 * Positions of a longest strictly increasing run of numbers, not necessarily adjacent, in O(n log n).
 *
 * @param values - The numbers.
 * @returns Indexes into `values`, in order.
 */
function longestIncreasing(values: readonly number[]): readonly number[] {
  // tails[length - 1] is the index of the smallest last value of an increasing run of that length found so far.
  const tails: number[] = [];
  const previous: (number | undefined)[] = [];
  values.forEach((value: number, index: number) => {
    let low: number = 0;
    let high: number = tails.length;
    while (low < high) {
      const middle: number = (low + high) >> 1;
      if ((values[tails[middle] ?? 0] ?? 0) < value) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    previous[index] = low > 0 ? tails[low - 1] : undefined;
    tails[low] = index;
  });
  const run: number[] = [];
  for (let index: number | undefined = tails.at(-1); index !== undefined; index = previous[index]) {
    run.unshift(index);
  }
  return run;
}
